cut-version: venv/bin/activate check-env
# 	./venv/bin/python3 1-cut-version.py
	./venv/bin/python3 2-correct-versions.py

venv/bin/activate: requirements.txt
	rm -rf __pycache__
	rm -rf venv
	python3 -m venv venv
	./venv/bin/pip install -r requirements.txt

clean:
	rm -rf __pycache__
	rm -rf venv

check-env:
ifndef RELEASE_VERSION
	$(error You must run `export RELEASE_VERSION=8.x` with the version you're releasing.))
endif
