# Contributing to MediConnect

Thank you for your interest in contributing to MediConnect! We welcome contributions from the community.

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue on GitHub with:
- A clear title and description
- Steps to reproduce the issue
- Expected behavior vs actual behavior
- Screenshots if applicable
- Your environment (OS, Node.js version, browser)

### Suggesting Features

We love to hear your ideas! Please open an issue with:
- A clear description of the feature
- Why you think it would be useful
- How it should work
- Any examples or mockups

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Install dependencies**: `npm install`
3. **Make your changes** and test thoroughly
4. **Follow the coding style** used throughout the project
5. **Write meaningful commit messages**
6. **Update documentation** if needed
7. **Submit a pull request** with a clear description

### Development Setup

```bash
# Clone your fork
git clone https://github.com/yourusername/mediconnect.git
cd mediconnect

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Initialize database
npx drizzle-kit push --config=drizzle.config.sqlite.ts

# Start development server
npm run dev
```

### Code Style Guidelines

- Use TypeScript for all new code
- Follow the existing code structure and patterns
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused
- Use async/await instead of callbacks

### Commit Message Guidelines

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Start with a capital letter
- Keep the first line under 50 characters
- Reference issues and pull requests after the first line

Examples:
```
Add appointment cancellation feature

- Implement cancel button in appointment list
- Add confirmation dialog
- Update backend API endpoint
- Fixes #123
```

### Testing

Before submitting a pull request:
- Test all functionality you've changed
- Test on different browsers (Chrome, Firefox, Safari)
- Test on mobile devices
- Verify no console errors
- Check that the build passes: `npm run build`

### Database Changes

If you modify the database schema:
1. Update the schema files in `shared/`
2. Generate migrations if needed
3. Update the storage layer in `server/storage.ts`
4. Document the changes in your PR

### What We're Looking For

We especially welcome contributions in these areas:
- Bug fixes
- Performance improvements
- Accessibility improvements
- Documentation improvements
- New features from the roadmap
- UI/UX enhancements
- Test coverage

### What to Avoid

- Breaking changes without discussion
- Large refactoring without prior approval
- Adding unnecessary dependencies
- Ignoring existing code patterns
- Submitting untested code

## Code of Conduct

### Our Standards

- Be respectful and inclusive
- Welcome newcomers
- Accept constructive criticism
- Focus on what's best for the community
- Show empathy towards others

### Unacceptable Behavior

- Harassment or discrimination
- Trolling or insulting comments
- Personal or political attacks
- Publishing others' private information
- Other unprofessional conduct

## Questions?

If you have questions about contributing, feel free to:
- Open an issue with the "question" label
- Email us at saimahmedemon7@gmail.com
- Join our discussions on GitHub

## Recognition

Contributors will be recognized in:
- The project's README
- Release notes
- GitHub's contributors page

Thank you for helping make MediConnect better! 🏥❤️
