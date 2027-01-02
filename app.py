# Browser Games — standalone browser games, including Neon City.
# Copyright (C) 2026 Federico Razzoli <federico.razzoli@vettabase.com>
# SPDX-License-Identifier: AGPL-3.0-only
#
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU Affero General Public License as published by
# the Free Software Foundation, version 3 of the License.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
# GNU Affero General Public License for more details.
#
# You should have received a copy of the GNU Affero General Public License
# along with this program (see LICENSE in the repository root).
# If not, see <https://www.gnu.org/licenses/>.

"""Tiny local test server for Neon City."""

from hashlib import sha256
from hmac import compare_digest
from os import environ, replace
from pathlib import Path
from tempfile import NamedTemporaryFile
from threading import Lock
from xml.etree import ElementTree

from flask import Flask, abort, request

app = Flask(__name__, static_folder="neon-city", static_url_path="")


@app.get("/")
def index():
    return app.send_static_file("index.html")


dialogue_directory = Path(app.static_folder)
save_lock = Lock()


@app.get("/conversation-editor")
def conversation_editor():
    return app.send_static_file("conversation-editor.html")


@app.get("/conversation-editor/venues")
def conversation_venues():
    return sorted(p.name.removesuffix("-conversations.xml")
                  for p in dialogue_directory.glob("*-conversations.xml"))


@app.get("/conversation-editor/venues/<venue>")
def load_conversation_venue(venue):
    path = dialogue_directory / f"{venue}-conversations.xml"
    if path not in dialogue_directory.glob("*-conversations.xml"):
        abort(404)
    data = path.read_bytes()
    return {"xml": data.decode("utf-8"), "revision": sha256(data).hexdigest()}


@app.put("/conversation-editor/venues/<venue>")
def save_conversation_venue(venue):
    path = dialogue_directory / f"{venue}-conversations.xml"
    if path not in dialogue_directory.glob("*-conversations.xml"):
        abort(404)
    # Require a custom header to prevent cross-origin form submissions.
    if request.headers.get("X-Conversation-Editor") != "1":
        abort(403)
    local = (request.remote_addr in {"127.0.0.1", "::1"}
             and request.host.split(":")[0] in {"localhost", "127.0.0.1"}
             and not request.headers.get("X-Forwarded-For"))
    token = environ.get("NEON_EDITOR_TOKEN")
    if not local and not (token and compare_digest(
            request.headers.get("Authorization", "").encode(),
            ("Bearer " + token).encode())):
        abort(401)
    if request.content_length is None or request.content_length > 1024 * 1024:
        abort(413)
    data = request.get_data()
    try:
        if b"<!" in data.replace(b"<!--", b""):
            abort(400)
        if ElementTree.fromstring(data).tag != "conversations":
            abort(400)
    except ElementTree.ParseError:
        abort(400)
    with save_lock:
        if request.headers.get("If-Match") != sha256(path.read_bytes()).hexdigest():
            abort(409)
        with NamedTemporaryFile(dir=path.parent, delete=False) as output:
            output.write(data)
        staged = Path(output.name)
        try:
            staged.chmod(path.stat().st_mode)
            replace(staged, path)
        finally:
            staged.unlink(missing_ok=True)
    return {"revision": sha256(data).hexdigest()}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=80)
