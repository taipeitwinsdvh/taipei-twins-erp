# BỘ LUẬT SỬA ERP VẬT TƯ MEP – TAIPEI TWINS (theo module)

> Bắt buộc đọc trước MỌI lần sửa `index.html`. Bản gốc ở Project claude.ai `claude/bo-luat-module.md`.
> Cập nhật: 29/12/2026. Ai đổi luật phải sửa cả 2 nơi.

---

## 0. LUẬT CHUNG (áp dụng mọi module)

1. **Mỗi lần sửa chỉ 1 module.** Ghi tên module ở đầu commit message: `[M5 In đơn] ...`. Không gộp sửa 2 module trong 1 commit.
2. **Trước khi sửa, xác định hàm dùng chung bị đụng** (bảng mục 13). Nếu đụng hàm dùng chung → grep mọi nơi gọi, liệt kê trong commit, và chạy checklist của **tất cả** module dùng hàm đó.
3. **Sửa hẹp, có điều kiện.** Thêm nhánh `if` cho trường hợp mới, không viết lại logic cũ. Không đổi regex/ngưỡng dùng chung để "chữa" một trường hợp.
4. **Không bao giờ xóa cứng dữ liệu.** Xóa = soft-delete (`_del:true, sta:"Hủy", delAt`). Không thêm công cụ sửa/gộp/xóa hàng loạt tự động (bài học "Rà soát dòng trùng" làm mất dữ liệu).
5. **Không tự đổi quy tắc nghiệp vụ.** Gặp chỗ mơ hồ (công thức lũy kế, ai thấy gì, cột in) → hỏi người dùng trước, không đoán.
6. **Khi người dùng nói "để như cũ"** → revert đúng commit đó, không sửa chồng thêm.
7. **Kiểm tra bắt buộc sau sửa:** tách script 4 → `node --check`; test hàm thuần (mục 14) nếu đụng; `git pull` trước, push `main` sau.
8. Không đồng bộ/ghi token: tài liệu `cfg.storage` (GitHub token) không sync; chỉ `storage_pub`.
9. Trả lời tiếng Việt, ngắn; cuối mỗi lần sửa nhắc: chờ 1–2 phút, bấm "Đã có bản cập nhật mới" hoặc Ctrl+F5.

---

## M1. Dữ liệu dòng đơn (`po`) & lịch sử (`hist`)
- Một dòng vật tư = 1 bản ghi `po`. Đơn GS = `bch`; mã PMH = `pmh`.
- `hist` chỉ **nối thêm** qua `Ne()`; không sửa/xóa phần tử cũ.
- Xóa dòng/đơn: soft-delete qua `mH`. Mọi danh sách, đếm, lũy kế phải loại `_del` và `sta==="Hủy"`.
- Badge, số đơn đếm theo **đơn** (Set `bch`), không theo dòng.

## M2. GS lập đơn / Đơn nháp
- GS **không thấy tồn kho, không thấy giá**.
- GS chọn vật tư từ danh mục VMOS đang bật (`TTnOn`: không `off`, không `hid`); mã ẩn thì GS không chọn được.
- Dòng ngoài VMOS vẫn lên đơn (ghi rõ ngoài VMOS). Có cột "Tầng / phạm vi" (`fl`), ghi chú GS (`nt`), ảnh mẫu (`matimg`).
- File BCH .xlsm: chỉ đọc sheet `PO_NCC` (Hạng mục VN/TQ, Đơn vị, KL "Kì này").
- Dòng "Chưa có mã VMOS" (lập đơn mới và đơn nháp/trả lại): hiện gợi ý tên đúng + nút "🔎 Chọn lại vật tư đúng từ danh mục" (`TTswapPick`, tìm theo VN và TW); bấm chọn → dòng thành vật tư VMOS.

## M3. Duyệt khối lượng (lần 1): GS → CHP → QS kiểm tra → CHT
- Chuỗi trạng thái: `Chờ CHP duyệt` → `QS kiểm tra` → `Chờ CHT duyệt` → `Chờ QS xử lý`.
- CHP theo gói: P01 & P03 Lê Thành Tùng, P02 Nguyễn Thanh Văn, P07 Trần Thanh. CHP chỉ xem, sai thì "Trả lại GS".
- CHT có thể trả thẳng GS (phải ghi lý do) hoặc giữ lại một phần/toàn bộ (→ "Vật tư giữ lại").
- Ở bước này chỉ hiện **link GS**; link QS chỉ hiện từ bước đơn giá (lần 2).
- **Ngày QS duyệt** = ngày QS kiểm tra xong gửi CHT duyệt KL.

## M4. QS lần 2: giá, tách mã PMH, gửi NCC
- Vật tư chính (VMOS/Giấy): QS chỉ chọn NCC, **không nhập giá**. Tạp phí (VTTH/DC/BHLĐ): QS nhập đơn giá + NCC rồi mới tách.
- Mã PMH tách phải gắn `par` = đơn PO-BCH gốc. Chỉ "Hủy" mã khi PMH chưa duyệt.
- Dòng vướng mắc chỉ nằm ở tab "Vướng mắc".
- **Làm lại ở bước giá** (trả lại lần 2 / hủy mã / xóa tách) **không được xóa** các bước duyệt KL đã có (xem `TTcut`).
- **Tạp phí – tên theo NCC (SKU):** QS chọn NCC → tự gắn SKU của NCC đó trong nhóm SKU (`cfg.tpg`, theo mã gộp/mã chung) vào dòng: `sku/skun/skuz`, `skuA:1` (`TTskuPatch` bọc `d0`). Nhiều SKU → QS chọn; không có SKU → vẫn tách mã bình thường với tên chung. **Không** đổi `vn/tw/key/mc/mcom` (theo dõi, lũy kế giữ nguyên). SKU GS đã chọn (DC, không `skuA`) không bị ghi đè. Chỉ tạp phí.
- Tìm nhóm SKU cho dòng (`TTskuFor`): theo `mc/gcode/code/mc0`, mã chung, **và theo tên** (tên dòng trùng Tên gộp mặt hàng/nhóm) – để dòng đơn cũ mang mã khác vẫn ra SKU.

## M5. In đơn đặt hàng (訂貨單)
- Khung chữ ký giữ **CENTRAL / HONHUI**. Không đổi form (đã revert 5 ô chữ ký).
- CENTRAL hiện chữ ký + tên + ngày của CHT duyệt (`TTchtSig`).
- Thứ tự trang: đơn → bảng lịch sử duyệt (cùng trang nếu vừa) → phụ lục KL đã ký → trang ảnh cuối cùng.
- Bảng lịch sử duyệt: sau khi CHT đã duyệt, ẩn thao tác cập nhật của QS (giữ QS Leader). Không gộp dòng.
- Đơn PMH **có giá gửi NCC**: không hiện bảng duyệt nội bộ. Đơn chưa giá: hiện bảng duyệt KL.
- Mã PMH **đang tách** (chưa bấm Gửi, mọi dòng "Chờ QS xử lý"): không chữ ký CENTRAL, không bảng lịch sử duyệt.
- Mã PMH **đã tách, đã Gửi, chưa giá** (PMH duyệt đơn…): bản thân mã PMH **không** gắn chữ ký/bảng duyệt; in kèm **phụ lục nguyên đơn PO-BCH đã duyệt KL** (có chữ ký, bảng duyệt đến CHT) – dùng chung cơ chế phụ lục `TTkl` của tạp phí.
- Chia trang theo chiều cao dòng **đo thật** (TTchunk + số đo trong W1): trang nào cũng đầy vừa đủ, chỉ trang cuối được ít dòng.
- Cột Lũy kế / Tồn kho / Tồn gói chỉ ở in duyệt KL, không ở in duyệt giá.
- Ghi chú dòng = ghi chú GS (`nt`) + ghi chú khác.
- **In mã PMH tạp phí:** tên VN/TW lấy **tên SKU theo NCC – luôn đọc tên hiện tại trong Data tạp phí theo mã SKU** (`TTskuOf`/`TTskuLive`; tên lưu trên dòng chỉ là dự phòng), cột Ghi chú thêm "Tên chung: …". Không có SKU → in tên chung như cũ. Phụ lục KL đã ký vẫn in tên chung.
- Sửa chiều cao dòng/ngưỡng sang trang (`TTrowH`, ngưỡng 880) phải in thử cả layout VMOS lẫn layout có cột lũy kế.

## M6. Lũy kế & tồn kho
- Chỉ tính cho đơn có ngày đặt **≥ 25/12/2026** (`TT_LKCUT`).
- **Gốc** = **Tổng nhập** file kho (cột F; theo gói: P01=K, P02=Q, P03=U+Y, P07=AC), chốt 1 lần ở đơn đầu tiên của mã (`lkb`, `v:2`).
- Lũy kế = gốc + KL các đơn hợp lệ trước + KL kỳ này. Đơn hợp lệ: không Hủy/Nháp/Cấp từ kho, không `_del`.
- Vật tư chính tính theo mã kho (`skey`); tạp phí theo **mã chung**.
- Tồn kho (cột riêng) = tồn file kho; nạp lại file kho là nguồn cao nhất.
- "Tổng đã đặt" ở màn QS là con số khác (mọi đơn, kể cả trước 25/12) – không trộn với lũy kế.

## M7. Theo dõi đơn toàn dự án
- Dạng thẻ chỉ cho QS / QS Leader / ADMIN. GS, Kho, CHP, CHT chỉ xem bảng chi tiết vật tư.
- Bảng chi tiết gom theo PO-BCH cho mọi vai trò; trạng thái mở/thu gọn nhớ ở `localStorage "tt-xl-open"`.
- Mở 1 đơn hiện dòng link: link GS + link KL đã duyệt (QS gắn sau khi CHT duyệt).
- Thẻ đếm: CHP / QS / CHT đang xử lý; "Chờ duyệt ≥3 ngày" = đã duyệt KL, chờ PMH; thẻ Chờ duyệt đứng trước thẻ Trễ.
- Không có nút xóa ở đây (trừ Admin).
- Admin sửa tên (`Kp0`): gõ VN/TW → danh sách gợi ý từ danh mục (VMOS; tạp phí theo gói); bấm chọn = ghi vn+tw 1 lần, giữ `vn0/tw0`, không đổi link kho.
- Gợi ý tên tạp phí bỏ mặt hàng đã ẩn, lấy tên mới nhất theo Data tạp phí.
- Dòng **tạp phí** trên đơn: Admin **chỉ chọn** tên trong danh mục; gõ tay không lưu; sửa tên trên đơn **không được** sửa/thêm danh mục tạp phí (`tpcat`).

## M8. Kho: nạp file, link kho, ma trận VMOS
- Nạp file kho ở thẻ "2. Kho CENTRAL" = tồn kho/nhập xuất; Data Tạp phí = danh mục tạp phí. Không ghi chéo.
- Link kho: "Đã chỉnh tay" chỉ khi Admin gán tay (`khomap`); gắn tự động = "Link theo ánh xạ VMOS / mã kho".
- Ma trận VMOS: chỉ hiện mã có kho **hoặc** VMOS; ẩn mã không có cả hai. Loại tạp phí (DC/VTTH/VTHH/BHLD/PPE/GG + mã tạp phí). GG. đưa vào tab Tạp phí DC.
- Mã kho gắn theo tên VMOS = đã có (trạng thái NAME), không tính "chưa có VMOS".
- Ma trận (VMOS & Tạp phí): số = **file kho + phiếu nhập/xuất web sau ngày chốt file** (`syWebAgg` / `TTwebPk`+`TTcwMerge`), ô Xuất ghi "+… web". **Nạp lại file kho = file kho là chuẩn** (tên & số), web chỉ cộng phần sau ngày chốt mới. Tên trong Ma trận vẫn theo file kho / Data tạp phí.
- Ma trận tab **Tạp phí (theo mã chung)** có nút **Xuất Excel**: xuất đúng danh sách đang lọc (loại / tìm / chỉ mã chung gộp), dòng TỔNG mã chung + từng mã gộp, Tổng & P01/P02/P03/P07 Nhập–Xuất–Tồn.
- **Nhập kho tạp phí:** Phiếu nhập kho & Kiểm tra phiếu nhập hiện "SKU · tên theo NCC · NCC" dưới tên chung (`TTskuTag`); bản ghi nhập (`moves` t:"in") lưu thêm `sku/skun/skuz`. Tên, mã, key của bản ghi nhập giữ nguyên (tồn/theo dõi không đổi).

## M9. Xuất kho & Phiếu đề nghị xuất kho
- Quy trình: Kho lập → GS xác nhận (trừ tồn) → Kho cấp phát (ảnh bắt buộc) → CHP → CHT.
- **Tên chuẩn khi xuất kho (từ 31/12/2026, chỉ dữ liệu mới):** ưu tiên **tên chuẩn chính thức** `cfg.khoname.m[mã kho]` (đặt ở menu Admin **"Đồng bộ tên vật tư"**, bản nháp `cfg.khoname_draft`, bấm **Phát hành** mới thành chính thức); chưa có → tạp phí = **tên theo MÃ CHUNG** (tên mặt hàng có mã = mã chung, `TTmcRoot`; không có thì tên gộp), vật tư chính = tên file kho. Tên VMOS chỉ hiện tham khảo. Phiếu mới lưu `nmS:1` → in/nhật ký giữ tên chuẩn, không đè tên VMOS. **Phiếu cũ (không `nmS`) giữ nguyên như trước.** Hàm: `TKs`/`TKsave` trong `Ad0`.
- Ô **Giám sát phụ trách** (`TTgsNames`): chỉ tên tài khoản vai trò **GS** (đọc `user_profiles` role GS). Admin đọc được → lưu danh sách vào `cfg.gslist` (`TTgsSave`, khi mở Xuất kho hoặc Tài khoản & Phân quyền) để tài khoản Kho dùng chung; không có thì lấy người lập đơn (`by`) đã từng ký vai GS, loại tên chỉ xuất hiện ở vai QS/CHP/CHT…, gộp tên trùng khác hoa/thường. Ô này **mặc định để trống** (không nhớ tên lần trước), bắt buộc chọn.
- Danh sách vật tư xuất: hiện mã có **tồn tổng > 0 hoặc tồn ở bất kỳ gói > 0**. SL xuất tối đa = max(tồn tổng khả dụng, tồn gói đã chọn).
- Phiếu in: 1 trang A4, Times New Roman 9pt, 20 dòng, viền ngoài đậm/trong mảnh, chữ giữa ô; 5 ô ký cuối trang: Đốc công, Thủ kho, GSPT, CHP, Chỉ huy trưởng.
- Lưới ảnh 8 ô bằng nhau, không ảnh vẫn giữ khung; PDF ký đính kèm được gộp.
- Admin được xóa phiếu và từng ảnh.

## M10. Danh mục VMOS / Tạp phí / Ảnh mẫu / Đồng bộ
- Thẻ 1 (Danh sach.xlsx) cập nhật cả ánh xạ và danh mục GS chọn; mã không có trong file → "🚫 Đang ẩn".
- Thẻ 1: cột **Mã kho (Báo cáo)** trong Danh sach.xlsx là **chuẩn** – mã MAT có trong file thì ánh xạ theo đúng file (ô trống = bỏ gắn mã kho), kể cả mã từng sửa tay; ánh xạ cũ lưu `cfg.sync_map_prev` trước khi ghi.
- Ảnh mẫu (`matimg`) theo mã; up hàng loạt theo tên file hoặc qua Excel.
- "Thanh toán – đơn giá tạp phí": chỉ QS / QS Leader.
- **Đồng bộ tên vật tư** (menu Admin, `TTnameSync`): mỗi mã kho hiện tên file kho, tên gộp tạp phí, tên VMOS gắn mã kho; sửa TÊN CHUẨN (nháp) – nút ← Kho / ← Tạp phí / ← VMOS, điền tên trống, xuất/nạp Excel; **Phát hành** = chép nháp → `cfg.khoname` (chính thức). Chỉ đổi cấu hình tên, không sửa đơn/phiếu cũ. Mỗi mã hiện KL **Nhập / Xuất (+ xuất web sau ngày chốt) / Tồn** theo mã kho; lọc "Đang còn tồn", "Có xuất kho". Tên chính thức hiện chỉ áp cho **Xuất kho**.
- Menu **Đồng bộ tên vật tư** có ở **Admin và Kho** (Kho sửa nháp, nạp Excel, Phát hành được).
- Nhận mã kho là **tạp phí theo mã SKU** chỉ khi: mã kho **không** gắn VMOS **và** tên file kho khớp ≥ 50% từ với tên SKU/tên gộp (`TTskuNmOk`). Tránh trùng mã kiểu CC.01 (vật tư chính) với SKU CC.01 của DC.
- Đồng bộ tên: cột "Tên mã chung tạp phí" + gợi ý tên chuẩn tạp phí theo **mã chung** (`TTmcRoot`).
- Đồng bộ tên có lọc **"⚠ Trùng mã với tạp phí"**: mã kho trùng mã SKU (không ghép) hoặc trùng mã tạp phí mà đã gắn VMOS; cột Tên gộp hiện cảnh báo đỏ, Excel có cột "Trùng mã tạp phí". Chỉ hiển thị, không tự sửa.
- Bảng Data tạp phí: **phía trước** (Mã chung, Mã gộp, Tên gộp, ĐVT) là chung – sửa ở 1 dòng thì **ghi cho mọi mặt hàng cùng mã gộp** (trừ cờ Ẩn); **phía sau** (SKU, tên chi tiết, NCC) độc lập từng dòng. Nhiều mặt hàng trùng mã gộp → mỗi SKU chỉ hiện dưới 1 mặt hàng (theo `o` = id mặt hàng khi sửa, hoặc khớp tên), không nhân bản.
- Quản lý Data Tạp phí có ô **lọc NCC** (theo NCC của từng dòng SKU, hoặc NCC mặc định nếu chưa có SKU).
- Nút **Sửa** trên bảng Data tạp phí luôn mở **một loại hộp "Sửa data"** (phần chung mã gộp + "Chỉ dòng này"). Dòng chưa có SKU: lưu = thêm dòng SKU vào nhóm `cfg.tpg` của mã gộp (tạo nhóm nếu chưa có), gắn `o` = mặt hàng. NCC chọn từ danh sách Data-NCC.

## M11. Phân quyền (tóm tắt)
- GS: không tồn, không giá. CHP/CHT: không sửa giá. Lưu OneDrive: chỉ Admin + QS. Xóa: chỉ Admin.
- **Admin xem tất cả**: ở các màn của GS (Đơn nháp & chờ kiểm tra, Theo dõi tiến độ – `TTmineGS` chỉ lọc khi tài khoản là GS) và **Xác nhận phiếu xuất kho** (mặc định "tất cả", không lọc theo tên).

## M12. Lưu trữ & bảo mật
- **Quản trị hệ thống** gồm các tab: Tài khoản & Phân quyền · Cấu hình lưu trữ · Đồng bộ OneDrive & Nhật ký · Thùng rác · **Sao lưu & khôi phục** · **Phân quyền hệ thống** (2 mục cuối đã bỏ khỏi menu trái).
- Supabase là kho chính; Firebase không dùng (`fb_on:false`). File/ảnh lưu kèm OneDrive.

---

## 13. HÀM DÙNG CHUNG – đụng vào phải test các module ghi bên cạnh

| Hàm | Dùng ở | Test module |
|---|---|---|
| `Ne` (ghi hist) | mọi thao tác duyệt | M1, M3, M4, M5 |
| `TTcut` (cắt hist khi làm lại) | in đơn, chữ ký, ngày duyệt | M3, M4, M5, M7 |
| `TThst`, `tY0`, `TTchtSig`, `TTsgId` | bảng duyệt & chữ ký in | M5 |
| `b2` (dựng dữ liệu in) | in đơn, phụ lục KL | M5, M6 |
| `TTlkKey/TTlkOk/TTlkStock/TTlkBase/TTlkCum/TTlkbSync` | lũy kế | M5, M6 |
| `stockOf`, `whLink`, `TTsyMap` | tồn, link kho | M6, M8, M9 |
| `mH` (xóa) | mọi nút xóa | M1, M7 |
| `TTnOn`, catpack, `TTdsCat` | danh mục GS chọn | M2, M10 |
| `TTxkData/TTxkHtml/TTxkPrint` | phiếu xuất | M9 |
| `TTrowH`, `TTchunk` (chia trang) | in đơn | M5 |
| `TTskuFor/TTskuOf/TTskuPatch/TTskuLive` (SKU theo NCC) | QS làm giá, in PMH, nhập kho | M4, M5, M8 |

## 14. CHECKLIST KIỂM TRA SAU SỬA
- **M5 In đơn:** in 1 đơn GS chưa duyệt; 1 đơn CHT đã duyệt KL; 1 đơn PMH chưa giá; 1 đơn PMH có giá; 1 đơn bị trả lại lần 2 → đủ chữ ký CENTRAL, bảng duyệt đúng, không trang trắng.
- **M6 Lũy kế:** mã có đơn trước 25/12 + đơn sau 25/12; mã tạp phí mã chung; lũy kế = Tổng nhập + KL.
- **M7 Theo dõi:** đăng nhập GS và QS xem dạng hiển thị đúng; số thẻ khớp số đơn.
- **M3/M4:** đi trọn 1 đơn GS → CHP → QS → CHT → QS tách → gửi NCC.
- Hàm thuần (`TTcut`, `TTlkCum`) có thể chạy test node bằng cách tách hàm từ script 4.
