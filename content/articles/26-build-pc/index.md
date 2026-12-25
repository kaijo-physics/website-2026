---
title: "デスクトップPCを自作しよう"
date: "2026-12-24"
draft: false
thumbnail: "images/THUMBNAIL.jpg"
---

<!--写真は
MoBo-Unboxed
CPU-Unboxed
CPU-Covered
CPU-Cooler-Box
SSD-Unboxed
MoBo-with-CPU-Cooler
RAM-Unboxed
RAM-Installed
MoBo-Wired-NoGPU
PSU-Unboxed
PSU-Installed-in-Case
GPU-Unboxed
PC-Interior-with-GPU
PC-Back-Cable-Management
PC-Front-Cable-Management(まだ撮ってない)
Windows-11-Box
の順番に使う予定
-->

こんにちは。物理部では部室にスペックの高いデスクトップPCを所有しています。  
どのように組み立てたのか紹介したいのですが、部室のPCをまた分解して写真を撮るのは難しかったため、
私が2025年の夏に作ったPCの写真を用いて組み立て方を超ざっくり解説しようと思います。  
作った当時はこのページを作ることを考えていなかったため、見にくい写真や順番が入れ替わっている写真があります。ごめんなさい。

## 用語解説
|  |  |
| :---: | --- |
| マザーボード | PCのパーツを置く土台となるもの |
| CPU | PCの演算処理を担う部品。複雑な計算が得意。とても熱くなる。 |
| CPUクーラー | 文字通り。とても熱いCPUを冷ますための部品。 |
| SSD | データを長期的に保存する部品。電源を切っても中身が消えない。ストレージ。 |
| メモリ | 作業中のデータを一時的に保存する部品。電源を切ると中身が消える。RAMとも。 |
| ケース | PCケース。マザーボードや電源ユニットなどの部品をおさめる筐体 |
| 電源ユニット | マザーボードやケース、グラフィックボードに電気を供給する。<br>人体でたとえるなら心臓。 |
| グラフィックボード | 大量の計算を並列して高速に行うのが得意なGPUのほか、冷却ファンなども搭載されている。 |
| OS | PCを動かすための土台となるプログラム。WindowsやMacOSなどがある。 |


## 1.マザーボードに基本的なパーツを載せる
箱から出したばかりの状態のマザーボードです。
<img src="./images/MoBo-Unboxed.jpg" width="50%" alt="箱から出したマザーボード">
まずCPUを取り付けます。おそらくここでの事故が多いため、この工程が一番緊張します。
<img src="./images/CPU-Installation.jpg" width="100%" alt="箱に入ったCPUからマザーボードに取り付けた状態">
次にSSD、CPUクーラーを取り付けます。
CPUには熱を効率よく伝えるためのグリスというペーストを塗る必要があります。
<img src="./images/CPU-Cooler-and-SSD-Installation.jpg" width="100%" alt="左からCPUクーラー、SSDの開封前後とマザーボードへの取り付け">
メモリを取り付けます。
マザーボードの種類によってどこに挿せばいいかが異なることがあるのでよく説明書を読みましょう。
<img src="./images/RAM-Installation.jpg" width="100%" alt="メモリ2枚と、マザーボードのメモリスロットに取り付けた状態">
とりあえずマザーボードでの作業はここで終了です。

## 2. マザーボードをケースに取り付ける
ケースにマザーボードを固定します。  
写真はすでに配線まで終わった状態ですが、本当は**3. 電源ユニットを取り付ける**で行います。順番が前後してしまってすいません。
<img src="./images/PC-Interior-Full-View-NoGPU.jpg" width="100%" alt="マザーボードをケースに取り付けた状態">

## 3. 電源ユニットを取り付ける
電源ユニットをケースに取り付け、各パーツに電気を供給するケーブルをつなぎます。
<img src="./images/PSU-Unboxed.jpg" width="100%" alt="箱から出した電源ユニット">
<img src="./images/PSU-Installed-in-Case.jpg" width="100%" alt="電源ケーブルをケース背面に配線した状態">

## 4. グラフィックボードを取り付ける
グラフィックボードをマザーボードに取り付けます。
電源ユニットからの補助電源ケーブルも繋ぎましょう。
<img src="./images/GPU-Unboxed.jpg" width="100%" alt="箱から出したグラフィックボード">
<img src="./images/PC-Interior-with-GPU.jpg" width="100%" alt="グラフィックボードを取り付けた状態">

## 5. ケーブルをまとめる
ケースの裏側でケーブルをまとめて、サイドパネルを戻します。  
ケーブルが綺麗にまとまっているとメンテナンスがしやすいのですが、私はあまりうまくできませんでした。
<img src="./images/PC-Back-Cable-Management.jpg" width="100%" alt="ケース背面にまとめたケーブル">

## 6. OSをインストールする
最後にOSをPCにインストールすれば完成です！今回はWindows 11を入れました。
写真の箱の中に入っているUSBメモリをPCに挿して起動すれば、インストールやセットアップが始まります。
<img src="./images/Windows-11-Box.jpg" width="100%" alt="Windows 11のパッケージ">


## 7. 今回の私の構成（参考までに）

| 部品 | 型番 |
| :---: | --- |
| CPU | AMD Ryzen 5 7600 |
| マザーボード | ASUS X870E-CREATOR WIFI |
| CPUクーラー | Cooler Master Hyper 212 3DHP Black |
| SSD | 2TB M.2 NVMe SSD CSSD-M2O2TP4R7260A00 |
| メモリ | Crucial CP2K24G56C46U5（24GB×2、合計48GB） |
| グラフィックボード | Gainward GeForce RTX 5060 Ti Python III 16GB |
| 電源ユニット | CPS Seasonic YS1200 |
| PCケース | Fractal Design Define 7 Black Solid |
| OS | Windows 11 |

今回つくったPCは将来的なグラフィックボードの交換なども考えて、ケースや電源ユニットにはかなり余裕のあるものを選びました。そのため、必ずしもこの構成を真似する必要はありません。
