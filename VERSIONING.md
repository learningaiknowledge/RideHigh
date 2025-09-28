# Versioning & Release Plan for RideHigh.com

## Versioning Strategy
- **Semantic Versioning (SemVer):**
  - Format: MAJOR.MINOR.PATCH (e.g., 1.0.0)
  - MAJOR: Breaking changes
  - MINOR: Backward-compatible features
  - PATCH: Bug fixes and minor improvements
- **Branching Model:**
  - `main`: Always production-ready
  - `develop`: (optional) Integration branch for features
  - `feature/*`: Feature-specific branches
  - `release/*`: Prepares a new production release
  - `hotfix/*`: Urgent fixes to production

## Release Process
1. Develop features in `feature/*` branches.
2. Merge to `main` (or `develop` if used) via Pull Request (PR) with clear commit messages.
3. Tag releases on `main` with version numbers (e.g., `v1.0.0`).
4. Use GitHub Releases for changelogs and downloadable builds.

## Commit Message Guidelines
- Use [Conventional Commits](https://www.conventionalcommits.org/):
  - `feat:` for new features
  - `fix:` for bug fixes
  - `chore:` for maintenance
  - `docs:` for documentation
  - `refactor:` for code refactoring
  - `test:` for adding or updating tests
  - `ci:` for CI/CD changes

## Example Workflow
- `git checkout -b feature/auth-modal`
- Work, commit with `feat(auth): add authentication modal`
- PR to `main` (or `develop`)
- Merge, then tag: `git tag v1.1.0 && git push --tags`

---

This plan ensures a clean, scalable, and maintainable codebase as the project grows.
