.PHONY: install dev build test check publish bump-patch bump-minor bump-major

node_modules: package.json
	bun install
	@touch node_modules

install: node_modules

dev: node_modules
	bun run dev

build: node_modules
	bun run build

test: node_modules
	bun test

check: test
	bun run typecheck

# Bumps package.json, commits and tags v<version> (needs a clean tree)
bump-patch bump-minor bump-major:
	npm version $(@:bump-%=%)

# Publishes visual-icons to npm. Bump first: make bump-patch|bump-minor|bump-major
publish: check
	npm publish
