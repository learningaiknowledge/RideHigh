-- FILE: supabase/check_availability_lock.sql
-- This function handles the atomic, concurrent seat reservation and lock.

CREATE OR REPLACE FUNCTION public.check_availability_lock(
    p_tour_id UUID,
    p_slot_date DATE,
    p_requested_seats INTEGER,
    p_lock_duration_minutes INTEGER DEFAULT 10
)
RETURNS TABLE (success BOOLEAN, reservation_token UUID, seats_available INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_seats_available INTEGER;
    v_current_lock TIMESTAMP WITH TIME ZONE;
    v_reservation_token UUID := uuid_generate_v4();
BEGIN
    -- 1. Lock the row for the transaction (SELECT FOR UPDATE)
    SELECT seats_available, locked_until INTO v_seats_available, v_current_lock
    FROM public.availability_slots
    WHERE tour_id = p_tour_id AND slot_date = p_slot_date
    FOR UPDATE; -- Locks the row until the transaction commits

    -- 2. Check for availability
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, NULL::UUID, 0; -- Slot does not exist
        RETURN;
    END IF;

    -- 3. Check for capacity and existing locks
    IF v_seats_available < p_requested_seats THEN
        -- Not enough seats
        RETURN QUERY SELECT FALSE, NULL::UUID, v_seats_available;
        RETURN;
    END IF;

    IF v_current_lock IS NOT NULL AND v_current_lock > timezone('utc'::text, now()) THEN
        -- Slot is currently locked by another user/process
        RETURN QUERY SELECT FALSE, NULL::UUID, v_seats_available;
        RETURN;
    END IF;

    -- 4. Apply the lock and reserve the seats
    -- We decrement seats available immediately and set a lock.
    UPDATE public.availability_slots
    SET 
        seats_available = seats_available - p_requested_seats,
        locked_until = timezone('utc'::text, now()) + (p_lock_duration_minutes || ' minutes')::interval
    WHERE tour_id = p_tour_id AND slot_date = p_slot_date;

    -- 5. Return success and the temporary reservation token (for payment confirmation)
    -- In a real scenario, the token would be stored temporarily in a separate 'reservations' table
    -- but for this atomic lock, we just signal success.
    RETURN QUERY SELECT TRUE, v_reservation_token, v_seats_available - p_requested_seats;

EXCEPTION
    WHEN OTHERS THEN
        -- Log error details here if needed
        RETURN QUERY SELECT FALSE, NULL::UUID, v_seats_available;
END;
$$;