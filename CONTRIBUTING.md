# Contributing Guide

Thank you for considering contributing to this project!

## 🚀 Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/myapp.git
   cd myapp
   ```
3. Set up the development environment:
   ```bash
   ./scripts/start.sh
   ```

## 🔧 Development Workflow

### Branch Naming

- `feature/` - New features
- `fix/` - Bug fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring
- `test/` - Test additions or updates

Example: `feature/user-authentication`

### Making Changes

1. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes

3. Test your changes:
   ```bash
   # Backend tests
   cd backend && npm test
   
   # Frontend tests
   cd frontend && npm test
   
   # Run linters
   npm run lint:all
   ```

4. Commit your changes:
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

### Commit Message Convention

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc)
- `refactor:` - Code refactoring
- `test:` - Test changes
- `chore:` - Build process or auxiliary tool changes

Examples:
```
feat: add user profile page
fix: resolve login authentication issue
docs: update deployment guide
```

### Pull Request Process

1. Update documentation if needed
2. Ensure all tests pass
3. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
4. Create a Pull Request with:
   - Clear title and description
   - Link to related issues
   - Screenshots (if UI changes)

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test
npm run test:watch  # Watch mode
```

### Frontend Tests

```bash
cd frontend
npm test
npm run test:watch  # Watch mode
```

## 📝 Code Style

### Formatting

We use Prettier for code formatting:

```bash
# Format all code
npm run format:all

# Format specific project
cd backend && npm run format
cd frontend && npm run format
```

### Linting

We use ESLint for code quality:

```bash
# Lint all code
npm run lint:all

# Lint specific project
cd backend && npm run lint
cd frontend && npm run lint
```

## 🗃️ Database Changes

### Creating Migrations

```bash
cd backend
npx prisma migrate dev --name your_migration_name
```

### Updating Schema

1. Modify `backend/prisma/schema.prisma`
2. Generate migration:
   ```bash
   npx prisma migrate dev
   ```
3. Update seed data if needed in `backend/src/scripts/seed.ts`

## 📚 Documentation

Update documentation when:
- Adding new features
- Changing API endpoints
- Modifying environment variables
- Changing deployment process

Documentation files:
- `README.md` - Main documentation
- `docs/DEPLOYMENT.md` - Deployment guide
- `docs/OPERATIONS.md` - Operations guide

## 🐛 Reporting Bugs

When reporting bugs, include:
- Clear description of the issue
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Docker version, etc)
- Logs and error messages

## 💡 Suggesting Features

When suggesting features:
- Explain the use case
- Describe the expected behavior
- Consider backward compatibility
- Include examples if possible

## 🔍 Code Review

All submissions require code review. We'll check:
- Code quality and style
- Test coverage
- Documentation updates
- Breaking changes
- Performance implications

## 📋 Checklist

Before submitting a PR:

- [ ] Code follows style guidelines
- [ ] Tests pass locally
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] No breaking changes (or documented if necessary)
- [ ] CI pipeline passes

## 🆘 Getting Help

- Check existing documentation
- Search existing issues
- Ask in pull request comments
- Contact maintainers

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.
