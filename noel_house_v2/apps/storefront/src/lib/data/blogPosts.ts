export interface BlogSection {
  heading: string
  paragraphs: string[]
  tips?: string[]
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  category: string
  date: string
  readTime: string
  author: string
  image: string
  sections: BlogSection[]
}

export const blogPosts: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'bi-quyet-giu-cay-thong-tuoi-lau',
    title: 'Bí Quyết Giữ Cây Thông Tươi Lâu Suốt Mùa Giáng Sinh',
    excerpt:
      'Những mẹo đơn giản giúp cây thông Nordmann giữ sắc xanh nguyên vẹn và tỏa hương thơm tự nhiên khắp căn nhà.',
    category: 'Mẹo Hay',
    date: '15 Tháng 11, 2026',
    readTime: '5 phút đọc',
    author: 'Đội ngũ Noel House',
    image: '/images/blog-1.png',
    sections: [
      {
        heading: '1. Cắt vát gốc trước khi cắm vào chân đế giữ nước',
        paragraphs: [
          'Cây thông tươi sau khi khai thác thường tiết nhựa để tự làm lành vết cắt ở phần gốc, vô tình tạo thành một lớp màng ngăn cản cây hút nước. Trước khi đặt cây vào chậu hoặc chân đế, bạn nên dùng cưa cắt bỏ khoảng 1,5 – 2 cm phần gốc cũ để mở lại các mạch dẫn nước tự nhiên.',
          'Ngay sau khi cắt gốc, hãy đặt cây vào chân đế có sẵn nước sạch trong vòng 30 phút để tránh nhựa kịp khô lại.',
        ],
      },
      {
        heading: '2. Duy trì mực nước ổn định mỗi ngày',
        paragraphs: [
          'Trong 3–5 ngày đầu tiên, một cây thông cao từ 1,5m đến 2m có thể hút tới 1–2 lít nước mỗi ngày. Bạn chỉ cần dùng nước máy sạch ở nhiệt độ phòng, không cần pha thêm đường hay hóa chất giữ tươi vì nước sạch luôn giúp mạch gỗ thông thoáng nhất.',
        ],
        tips: [
          'Kiểm tra khay nước vào mỗi buổi sáng và buổi tối để đảm bảo phần gốc luôn ngập nước.',
          'Tránh để mực nước cạn hẳn dưới mặt cắt gốc khiến cây ngừng hút nước.',
        ],
      },
      {
        heading: '3. Chọn vị trí đặt cây tránh nguồn nhiệt trực tiếp',
        paragraphs: [
          'Nhiệt độ cao từ ánh nắng gắt buổi trưa, bếp sưởi, hoặc luồng gió nóng từ các thiết bị điện tử sẽ làm lá thông mất ẩm nhanh và dễ rụng kim. Vị trí lý tưởng nhất là góc phòng thoáng mát, gần cửa sổ đón ánh sáng dịu và sử dụng đèn LED dây tỏa nhiệt thấp để trang trí.',
        ],
      },
    ],
  },
  {
    id: 'post-2',
    slug: 'goi-y-chon-tang-huong-nen-thom',
    title: 'Gợi Ý Chọn Tầng Hương Nến Thơm Cho Đêm Tiệc Ấm Cúng',
    excerpt:
      'Kết hợp gỗ thông, quế và cam ngọt để tạo không gian Giáng sinh ấm áp, lưu giữ kỷ niệm bên gia đình.',
    category: 'Không Gian',
    date: '20 Tháng 11, 2026',
    readTime: '4 phút đọc',
    author: 'Đội ngũ Noel House',
    image: '/images/blog-2.png',
    sections: [
      {
        heading: '1. Hiểu nhanh 3 tầng hương để không gian không bị nồng',
        paragraphs: [
          'Một hũ nến thơm cân bằng luôn được xây dựng từ ba lớp hương: hương đầu tươi sáng đánh thức khứu giác ngay khi thắp, hương giữa tạo cảm giác ấm áp quây quần, và hương cuối trầm lắng lưu lại thật lâu trên rèm cửa, sofa vải.',
          'Vào những buổi tối se lạnh cuối năm, công thức dễ chịu nhất cho phòng khách là nhóm cam chanh nhẹ ở tầng đầu kết hợp gia vị ấm và gỗ trầm ở hai tầng sau.',
        ],
      },
      {
        heading: '2. Ba công thức mùi hương gợi ý theo từng khu vực',
        paragraphs: [
          'Mỗi góc sinh hoạt trong nhà sẽ hợp với một sắc thái mùi hương khác nhau để bữa tiệc vừa ấm cúng vừa không lấn át mùi đồ ăn.',
        ],
        tips: [
          'Phòng khách đón bạn bè: Cam ngọt, vỏ quế và gỗ tuyết tùng — tạo cảm giác thân mật, rộn ràng ngay từ khi mở cửa.',
          'Bàn ăn tối Giáng sinh: Thông xanh, bạc hà nhẹ và bạch đậu khấu — thanh sạch, dễ chịu, không làm át hương vị món ăn.',
          'Phòng ngủ & góc đọc sách: Vani ấm, hổ phách và gỗ đàn hương — êm dịu, thư giãn sau một ngày dài.',
        ],
      },
      {
        heading: '3. Mẹo đốt nến chuẩn để sáp tan đều và giữ hương bền',
        paragraphs: [
          'Ở lần đốt đầu tiên, bạn nên để nến cháy liên tục khoảng 1,5 – 2 giờ cho tới khi bề mặt sáp tan chảy đều ra tận thành hũ, giúp tránh hiện tượng lõm tim nến. Trước mỗi lần thắp lại, hãy cắt ngắn bấc còn khoảng 0,5 cm để ngọn lửa êm, không tạo khói đen.',
        ],
      },
    ],
  },
  {
    id: 'post-3',
    slug: 'xu-huong-trang-tri-vong-nguyet-que-2026',
    title: 'Xu Hướng Trang Trí Vòng Nguyệt Quế Tối Giản Năm 2026',
    excerpt:
      'Phong cách Bắc Âu tinh tế với lá khô tự nhiên, quả thông và ruy băng nhung cho mùa lễ hội.',
    category: 'Xu Hướng',
    date: '25 Tháng 11, 2026',
    readTime: '6 phút đọc',
    author: 'Đội ngũ Noel House',
    image: '/images/blog-3.png',
    sections: [
      {
        heading: '1. Vẻ đẹp tiết chế từ vật liệu tự nhiên nguyên bản',
        paragraphs: [
          'Thay vì phủ kín phụ kiện lấp lánh nhiều màu sắc, xu hướng Giáng sinh 2026 quay về với sự mộc mạc của lá tùng tươi, cành khuynh diệp (bạc hà), quả thông khô và lát cam sấy. Những khoảng hở tự nhiên trên khung mây hoặc khung kim loại mảnh giúp chiếc vòng trông nhẹ nhàng, tinh tế hơn hẳn.',
        ],
      },
      {
        heading: '2. Điểm nhấn ruy băng nhung tông trầm',
        paragraphs: [
          'Chỉ cần một dải ruy băng chất liệu nhung hoặc vải lanh (linen) màu đỏ rượu vang (#800020), xanh rêu đậm hoặc nâu be thả rủ tự nhiên ở phần đáy vòng là đã đủ tạo điểm nhấn sang trọng cho cửa chính hoặc mảng tường phòng khách.',
        ],
        tips: [
          'Ưu tiên tối đa 2–3 gam màu chủ đạo (ví dụ: xanh lá trầm, nâu gỗ và đỏ đô).',
          'Đặt thêm một chiếc chuông đồng nhỏ ở tâm vòng để tạo hiệu ứng thủ công ấm áp.',
        ],
      },
      {
        heading: '3. Cách bảo quản để vòng nguyệt quế đẹp suốt cả tháng',
        paragraphs: [
          'Nếu treo vòng nguyệt quế lá tươi ở cửa ra vào, bạn có thể xịt phun sương nhẹ mặt sau lá 2–3 ngày một lần. Khi lá dần khô lại, cấu trúc cành khuynh diệp và tùng vẫn giữ nguyên phom dáng đẹp mắt như một mẫu trang trí khô nghệ thuật.',
        ],
      },
    ],
  },
]