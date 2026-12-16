#!/bin/sh
# Finder may start without the Homebrew directories on PATH.
PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export PATH
cd "$(dirname "$0")" || exit 1
exec ./tools/viewer/launch "$@"
