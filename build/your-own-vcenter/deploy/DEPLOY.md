# Your own vCenter: the built folder

A folder of static files. No database, no server code, no sign-in, no internet.

1. Copy: copy this whole folder to a web server that serves static files, under any path.
2. Serve: start the server. The sample `nginx.conf.sample` shows one, with security headers.
3. Open: open the address in a desktop browser. The sample fleet loads at once.

The data is a sample. Dropped files are read in the browser and sent nowhere.

How to build, change and update this application: the README of the source folder `build/your-own-vcenter/` in the isvara repository.
