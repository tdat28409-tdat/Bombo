# Nghề Xưa Nét Mới — Di Sản Dân Tộc X'tiêng Sóc Bom Bo

Trang web tĩnh (Static SPA) giới thiệu di sản văn hóa dân tộc X'tiêng tại Sóc Bom Bo, Đồng Nai: Nghề dệt thổ cẩm khung cửi lưng, Nghề đan gùi lồ ô tươi, Nhà dài trệt sát mặt đất (không chân sàn), Giã gạo chày tay, Rượu cần Đ'rắp S'lung, Cồng chiêng X'tiêng và mô hình 3D tương tác (Three.js).

## Cấu trúc thư mục

- `index.html` — Entry point của ứng dụng
- `css/styles.css` — Giao diện & responsive styles
- `js/app.js`, `js/data.js`, `js/diorama-3d.js`, `js/audio-engine.js` — Logic SPA, dữ liệu di sản, mô hình 3D và âm thanh
- `js/vendor/three.min.js` — Thư viện Three.js
- `public/images/` — Hình ảnh tư liệu
- `render.yaml` — Cấu hình Render Blueprint (Static Site)

## Chạy local

Mở bằng bất kỳ HTTP server tĩnh nào tại thư mục gốc:

```bash
npx serve .
# hoặc
python -m http.server 8080
```

## Deploy lên Render

1. Đẩy repository lên GitHub.
2. Vào [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** (hoặc **Static Site**).
3. Kết nối repo GitHub:
   - Nếu dùng **Blueprint**: Render tự đọc file `render.yaml`.
   - Nếu tạo **Static Site** thủ công: để **Build Command** trống, **Publish Directory** là `.`.

