# Điểm Nhảy GPA

Website tính điểm TP3, GPA học kỳ và ước tính thay đổi GPA tích lũy. Dự án dùng React + Vite, không cần backend.

## 1. Chạy trên máy bằng VS Code

Cài Node.js bản LTS: https://nodejs.org/

Mở thư mục dự án trong VS Code, mở Terminal và chạy:

```bash
npm install
npm run dev
```

Mở địa chỉ localhost được hiển thị trong Terminal (thường là http://localhost:5173).

## 2. Kiểm tra bản dựng

```bash
npm run build
npm run preview
```

## 3. Đưa mã nguồn lên GitHub

1. Tạo repository mới trên GitHub, ví dụ `diem-nhay-gpa`.
2. Chọn Public nếu muốn mã nguồn công khai.
3. Mở Terminal tại thư mục dự án và chạy:

```bash
git init
git add .
git commit -m "Initial Điểm Nhảy GPA website"
git branch -M main
git remote add origin https://github.com/TEN_GITHUB/diem-nhay-gpa.git
git push -u origin main
```

Thay `TEN_GITHUB` bằng tên tài khoản GitHub của bạn.

## 4. Triển khai bằng GitHub Pages

### Cách khuyến nghị: GitHub Actions

1. Mở `vite.config.js`.
2. Không cần sửa `base` thủ công: GitHub Actions tự lấy tên repository để cấu hình đường dẫn.
3. Trên GitHub, vào **Settings → Pages**.
4. Ở **Build and deployment → Source**, chọn **GitHub Actions**.
5. Tạo file `.github/workflows/deploy.yml` theo nội dung dưới đây rồi push lên GitHub.

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Sau khi workflow chạy thành công, website sẽ có địa chỉ dạng:
`https://TEN_GITHUB.github.io/diem-nhay-gpa/`

## 5. Lưu ý về dữ liệu và công thức

- Website hiện không yêu cầu đăng nhập và không gửi dữ liệu lên máy chủ.
- Thông tin được lưu trong LocalStorage của trình duyệt trên thiết bị đang sử dụng.
- Xóa dữ liệu trình duyệt hoặc đổi thiết bị có thể làm mất/không thấy dữ liệu cũ.
- Bảng quy đổi hệ 4 mặc định dựa trên file Excel người dùng cung cấp: A=4; B+=3,5; B=3; C+=2,5; C=2; D+=1,5; D=1; F=0. Người dùng có thể chỉnh trong mục **Thang điểm**.
- Bảng mốc điểm TP3 mặc định là A+=9,5; A=8,5; B+=8; B=7; C+=6,5; C=5,5; D+=5; D=4; F=0. Cần đối chiếu quy định của trường trước khi sử dụng chính thức.
- Điểm nhảy là phép tính dự báo GPA tích lũy theo GPA và tín chỉ đã tích lũy cùng các môn dự kiến. Công cụ không thay thế quy chế đào tạo của trường.

## 6. Cấu trúc

```text
diem-nhay-gpa/
├── public/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```
