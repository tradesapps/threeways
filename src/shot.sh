for f in "$@"; do google-chrome --headless=new --no-sandbox --disable-gpu --screenshot=png-$f.png --window-size=1280,880 "file://$(pwd)/$f.svg" >/dev/null 2>&1; done
