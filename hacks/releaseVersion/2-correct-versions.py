"""Automate step one of the version release process."""

from git import Repo
import os
import subprocess
import re


DOCS_ROOT = "../.."
VERSIONS_FILEPATH = "src/versions.js"

def _previous_version(release_version):
    (major, minor) = map(int, release_version.split("."))
    return f"{major}.{minor - 1}"

def correct_versions(previous_version, release_version):
    """Get the release version from environment variables."""

    with open(f"{DOCS_ROOT}/{VERSIONS_FILEPATH}") as f:
        content = f.read()
        content = re.sub(
            f'const currentVersion = "{re.escape(previous_version)}";',
            f'const currentVersion = "{release_version}";',
            content,
            flags=re.MULTILINE,
        )

    with open(f"{DOCS_ROOT}/{VERSIONS_FILEPATH}", "w") as f:
        f.write(content)

def commit_changes():
    """Commit changes."""

    repo = Repo(DOCS_ROOT)
    repo.git.add([VERSIONS_FILEPATH])
    repo.index.commit(f"release({release_version}): correct versions.js")

if __name__ == "__main__":
    assert "RELEASE_VERSION" in os.environ, "Set the release version: `export RELEASE_VERSION=8.x`"
    
    release_version = os.environ["RELEASE_VERSION"]
    previous_version = _previous_version(release_version)

    correct_versions(previous_version, release_version)
    commit_changes()

