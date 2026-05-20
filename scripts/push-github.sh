#!/bin/bash
set -e

REPO_NAME="family-finance-app"

echo "=========================================="
echo "🐙 Initializing Git and Creating GitHub Repo"
echo "=========================================="

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Error: git is not installed."
    exit 1
fi

# Check if gh CLI is installed
if ! command -v gh &> /dev/null; then
    echo "❌ Error: gh CLI is not installed."
    exit 1
fi

# Initialize git if not already initialized
if [ ! -d ".git" ]; then
    git init
    git branch -M main
fi

# Add all files
git add .

# Initial commit
git commit -m "feat: initial commit for Family Finance App (FamiFund)" || echo "No changes to commit"

# Create a public repository using gh CLI
echo "🚀 Creating public GitHub repository: $REPO_NAME"
# This will create a public repo and automatically link the remote origin
gh repo create "$REPO_NAME" --public --source=. --remote=origin --push || {
    echo "⚠️ Warning: Repo might already exist on GitHub, trying to set remote manually..."
    # If origin already exists or failed, we try to grab git config username
    GH_USER=$(gh api user -q .login)
    git remote remove origin || true
    git remote add origin "https://github.com/$GH_USER/$REPO_NAME.git"
    git push -u origin main
}

echo "=========================================="
echo "🎉 Code successfully pushed to GitHub!"
echo "Visit your repository online 🚀"
echo "=========================================="
