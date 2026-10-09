DOCS_ROOT = "../.."
HTACCESS_FILEPATH = "static/.htaccess"

def _next_version(release_version):
    (major, minor) = map(int, release_version.split("."))
    return f"{major}.{minor + 1}"

def _add_before_section(section_heading, content_to_add):
    """Append content before a section in .htaccess."""

    with open(HTACCESS_FILEPATH) as f:
        content = f.read()
        content = re.sub(rf"^(#[#-]+\n#[ \t]*{re.escape(section_heading)}\n#[#-]+\n[\s\S]*?#[#-]+\n)", rf"{content_to_add}\1", content, flags=re.MULTILINE)

    with open(HTACCESS_FILEPATH, "w") as f:
        f.write(content)

def add_next_version_section(next_version):
    section_content = f"""

#---------------------------------------------------------------------------------
#   {next_version}: content moves introduced prior to the release of version {next_version}.
#---------------------------------------------------------------------------------

"""
    _add_before_section(HTACCESS_FILEPATH, "8.10: content moves introduced prior to the release of version 8.10.", section_content)

def commit_changes():
    """Commit changes."""

    repo = Repo(DOCS_ROOT)
    repo.git.add([VERSIONS_FILEPATH])
    repo.index.commit(f"release({release_version}): correct versions.js")

if __name__ == "__main__":
    assert "RELEASE_VERSION" in os.environ, "Set the release version: `export RELEASE_VERSION=8.x`"
    
    release_version = os.environ["RELEASE_VERSION"]
    next_version = _next_version(release_version)

    add_next_version_section(next_version, release_version)
    commit_changes()