# 台灣地圖大冒險

[開始玩遊戲](https://ivanzhong085.github.io/taiwan-map-quest/)

在空白地圖上找出地名。可以選縣市、鄉鎮市區、湖泊、溪流或水庫，適合用手機、平板和電腦練習。

1. 找出問號的位置，或點選想練習的區域。
2. 點一下地名就能填入。用過的名稱會變灰。
3. 「整張批改」可以點地圖上的地名取回答案，全部填完再送出。「逐題批改」會在每次選擇後給提示，答對就換題。

## 圖資與字型

行政區界線由 [Taiwan Atlas](https://github.com/dkaoster/taiwan-atlas) 的鄉鎮市區圖資簡化而來，原始資料來自內政部國土測繪中心，詳見 [MIT 授權](map-license.txt)。部分離島移位或放大顯示。溪流選取代表性河段，湖泊和水庫以點位表示，詳見[水文圖資來源](water-sources.json)。遊戲地圖用於位置練習。

字型採用[源泉圓體](https://github.com/ButTaiwan/gensen-font)子集，詳見 [SIL Open Font License 1.1](font-license.txt)。

## 本機試玩

在此目錄執行 `python3 -m http.server 8000`，然後以瀏覽器開啟 `http://localhost:8000/`。
