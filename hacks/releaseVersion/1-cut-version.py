"""Automate step one of the version release process."""

from git import Repo
import os
import subprocess

def cut_release_version(release_version):
    """Get the release version from environment variables."""

    return subprocess.run(["npm", "run", "docusaurus", "docs:version", release_version], capture_output=True, text=True)

def commit_changes():
    """Commit changes."""

    repo = Repo("../..")
    repo.git.add(["versioned_docs", "versioned_sidebars", "versions.json"])
    repo.index.commit(f"release({release_version}): cut new version")

if __name__ == "__main__":
    assert "RELEASE_VERSION" in os.environ, "Set the release version: `export RELEASE_VERSION=8.x`"
    
    release_version = os.environ["RELEASE_VERSION"]
    cut_release_version(release_version)
    commit_changes()

