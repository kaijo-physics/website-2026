---
title: "ドローン班活動日誌　第一回"
date: "2026-12-18"
draft: true
thumbnail:
---

こんにちは。ドローン班です。

この班ではドローンの制作を行なっています。今までのドローン班から完全に独立した開発を始めました。

現在の進捗は以下のとおりです。

1. モーターの動作

   <iframe width="560" height="315" src="https://www.youtube.com/embed/wHTmOHjaAqA?si=sVLIVL3n-u67GkFo" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

   上の動画は実際にモーターを動かした時の動作音になります。近くで聞くと非常に怖いです。時々振動でネジが緩むことがあって本当に肝が冷えます。

   <span style="font-size:50%">(一回飛んできたことがあります。)</span>

   ![ネジの緩んでしまったモーター](./images/緩んだネジ.webp "ネジの緩んでしまったモーター")

   <div style="display: flex;">
   このモーターはESP32というマイコンで制御しています。ESP32はかなり特色のあるマイコンで安価にwifi通信が実現できます。これを使うとweb上での操作が可能になります
   <img src="./images/IMG_2322_結果.webp" title="黒い方がESP32" alt="ESP" width="50%" />
   <img src="./images/コントロール画面.webp" title="コントロール画面" alt="操作画面" width="50%" />
     </div>

2. 