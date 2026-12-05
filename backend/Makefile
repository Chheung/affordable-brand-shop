name ?= "name"
env ?= "local"
FILE_NAME = $(shell if [ "$(env)" = "local" ]; then echo "database/migration/connection.json"; else echo "database/migration/$(env).connection.json"; fi)
DB_DATABASE = $(shell jq -r '.db' $(FILE_NAME))

# Migration
diff:
	@atlas schema diff --from $$(sh ./cmd/atlas_dsn.sh --file $(FILE_NAME))/$(DB_DATABASE)?sslmode=disable --dev-url $$(sh ./cmd/atlas_dsn.sh --file $(FILE_NAME))/$(DB_DATABASE)_tmp?sslmode=disable --to "file://database/migration/schema.hcl"

diff-rev:
	@atlas schema diff --to $$(sh ./cmd/atlas_dsn.sh --file $(FILE_NAME))/$(DB_DATABASE)?sslmode=disable --dev-url $$(sh ./cmd/atlas_dsn.sh --file $(FILE_NAME))/$(DB_DATABASE)_tmp?sslmode=disable --from "file://database/migration/schema.hcl"

create:
	@$$(go env GOPATH)/bin/goose -dir="$$(pwd)/database/migration/sql" create $(name) sql

up:
	@$$(go env GOPATH)/bin/goose -dir="$$(pwd)/database/migration/sql" postgres "$$(sh ./cmd/dsn.sh --file $(FILE_NAME))" up

down:
	@$$(go env GOPATH)/bin/goose -dir="$$(pwd)/database/migration/sql" postgres "$$(sh ./cmd/dsn.sh --file $(FILE_NAME))" down

reset:
	@$$(go env GOPATH)/bin/goose -dir="$$(pwd)/database/migration/sql" postgres "$$(sh ./cmd/dsn.sh --file $(FILE_NAME))" reset
