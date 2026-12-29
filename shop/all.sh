set -e
rm -f out/part*
(for s in 0 434 ; do python3 render.py range $s $((s+434)); done) > out/w1.log 2>&1 &
(for s in 868 1302 ; do python3 render.py range $s $((s+434)); done) > out/w2.log 2>&1 &
wait
for f in out/part?????.mp4; do echo "file '$(basename $f)'"; done > out/list.txt
for v in "sound magazin-synth" "sfx magazin-bez-muzyki"; do set -- $v
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i out/$1.wav -c:v libx264 -preset slow -b:v 3800k -maxrate 6000k -bufsize 8000k -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest out/$2.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/$2.mp4
done
