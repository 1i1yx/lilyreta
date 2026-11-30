lilyreta site
=============

upload everything in this folder to your host as-is (keep the folders).
no build step. index.html is the home page.

what to edit
------------
data/site.js         your discord user id for the live status card
data/posts.js        blog post list
blog/_template.html  copy this for each new post
data/projects.js     mini websites + projects
data/favourites.js   favourite games + anime
data/changelog.js    site changelog
data/buttons.js      88x31 buttons (images go in img/buttons/)
data/gd.js           geometry dash tracker (use gd-editor.html)
index.html           about text + the two webring slots (look for the comments)

gd tracker
----------
open gd-editor.html on your computer, edit, press "download gd.js",
replace data/gd.js with it, upload data/gd.js.
thumbnails come from the level id automatically.
only people who can upload to your hosting can change the tracker.

brandbook.html stays on your computer (it's in .gitignore).
