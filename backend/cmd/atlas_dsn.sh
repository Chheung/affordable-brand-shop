#!/bin/bash

# Function to parse command line arguments
parseCmd() {
  while [[ $# -gt 0 ]]; do
    case $1 in
      --file)
        if [[ -z "$2" || "$2" == --* ]]; then
          echo "invalid file value"
          exit 1
        fi
        FILENAME="$2"
        shift
        ;;
      *)
        ;;
    esac
    shift
  done
}

# Main script execution
FILENAME="connection.json"
parseCmd "$@"

if [[ ! -f "$FILENAME" ]]; then
  echo "unable to open $FILENAME"
  exit 1
fi

# Read the JSON file
JSON=$(cat "$FILENAME")

# Extract values from JSON
DRIVER=$(echo "$JSON" | jq -r '.driver')
USER=$(echo "$JSON" | jq -r '.user')
PASSWORD=$(echo "$JSON" | jq -r '.password')
HOST=$(echo "$JSON" | jq -r '.host')
PORT=$(echo "$JSON" | jq -r '.port')

# Construct DSN
DSN="${DRIVER}://${USER}:${PASSWORD}@${HOST}:${PORT}"

echo "$DSN"
