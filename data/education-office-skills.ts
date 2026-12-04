export const EDUCATION_AND_OFFICE_SKILLS = [
  {
    id: "soan-giao-an",
    category: "day-hoc",
    title: "Soạn giáo án theo tiết",
    summary: "Thiết kế mục tiêu, hoạt động và kiểm tra cuối tiết.",
    description: "Dùng khi giáo viên cần soạn giáo án theo môn, khối lớp, chủ đề và thời lượng có sẵn.",
    instructions: `## Cách thực hiện
1. Xác định khối lớp, thời lượng, kiến thức nền, thiết bị và mục tiêu bài học. Với chuẩn đầu ra cụ thể, sử dụng tài liệu giáo viên cung cấp.
2. Viết mục tiêu quan sát được. Phân bổ thời gian cho mở đầu, hình thành kiến thức, luyện tập và đánh giá cuối tiết.
3. Nêu việc của giáo viên và học sinh ở mỗi hoạt động. Dự kiến lỗi thường gặp và cách hỗ trợ học sinh đang gặp khó khăn.

## Kết quả
Trả mục tiêu, học liệu, bảng tiến trình theo phút và một câu hỏi kiểm tra nhanh cuối tiết.

## Ví dụ yêu cầu
Soạn một tiết Toán 45 phút lớp 6 về so sánh phân số. Lớp có bảng và phiếu giấy.`,
  },
  {
    id: "thiet-ke-hoat-dong-lop",
    category: "day-hoc",
    title: "Thiết kế hoạt động lớp",
    summary: "Chuẩn bị trò chơi, thảo luận hoặc bài tập nhóm.",
    description: "Dùng khi giáo viên muốn tổ chức một hoạt động trên lớp với thời lượng, sĩ số và học liệu cụ thể.",
    instructions: `## Cách thực hiện
1. Làm rõ kiến thức muốn củng cố, sĩ số, thời lượng và mức độ tham gia mong muốn.
2. Viết luật hoặc nhiệm vụ ngắn để chiếu lên bảng. Nêu cách chia nhóm, vai trò, số lượt và sản phẩm cần nộp.
3. Đề xuất cách hỗ trợ học sinh cần thêm thời gian và cách tăng độ khó cho nhóm hoàn thành sớm.

## Kết quả
Trả kịch bản điều phối, danh sách vật liệu, tiêu chí quan sát và câu hỏi chốt hoạt động.

## Ví dụ yêu cầu
Thiết kế hoạt động nhóm 12 phút về nhận diện luận điểm cho lớp 8 có 40 học sinh.`,
  },
  {
    id: "soan-de-kiem-tra",
    category: "day-hoc",
    title: "Soạn đề và ma trận",
    summary: "Tạo câu hỏi, đáp án và thang điểm theo mục tiêu.",
    description: "Dùng khi giáo viên có phạm vi kiến thức và cần soạn ma trận, đề kiểm tra, đáp án hoặc thang điểm.",
    instructions: `## Cách thực hiện
1. Xác định khối lớp, phạm vi kiến thức, hình thức, thời lượng và tổng điểm. Áp dụng tỷ lệ mức độ theo yêu cầu giáo viên cung cấp.
2. Lập ma trận liên kết từng nhóm câu hỏi với mục tiêu. Viết đề tự đủ dữ kiện, kiểm tra phương án nhiễu và giải thử từng câu.
3. Đối chiếu điểm từng câu với tổng điểm. Nêu cách cho điểm từng phần và chấp nhận các cách giải đúng tương đương.

## Kết quả
Trả ma trận, bản đề dành cho học sinh và phần đáp án kèm thang điểm dành cho giáo viên.

## Ví dụ yêu cầu
Tạo đề Toán lớp 7 trong 30 phút về tỉ lệ thức với 6 câu trắc nghiệm và 2 câu tự luận, tổng 10 điểm.`,
  },
  {
    id: "tao-rubric-cham-bai",
    category: "day-hoc",
    title: "Tạo rubric chấm bài",
    summary: "Viết tiêu chí, mức đạt và cách quy đổi điểm.",
    description: "Dùng khi giáo viên cần bảng tiêu chí đánh giá bài viết, bài nói, sản phẩm nhóm hoặc dự án.",
    instructions: `## Cách thực hiện
1. Xác định nhiệm vụ, mục tiêu chính và số mức đánh giá. Chọn các tiêu chí quan sát được từ bài làm.
2. Mô tả dấu hiệu ở từng mức bằng minh chứng cụ thể. Phân biệt các mức bằng chất lượng thực hiện hoặc mức độ hoàn thành.
3. Đặt trọng số theo mục tiêu và kiểm tra cách cộng điểm. Thêm ví dụ để hai người chấm có thể áp dụng nhất quán.

## Kết quả
Trả bảng tiêu chí, các mức đạt, cách quy đổi điểm và một phiên bản ngắn để chia sẻ trước với học sinh.

## Ví dụ yêu cầu
Tạo rubric 4 mức, thang 10 điểm cho bài thuyết trình nhóm lớp 9 về bảo vệ nguồn nước.`,
  },
  {
    id: "soan-phieu-hoc-tap",
    category: "day-hoc",
    title: "Soạn phiếu học tập",
    summary: "Tạo bài luyện tập có hướng dẫn và đáp án.",
    description: "Dùng khi giáo viên muốn tạo phiếu học tập để in, giao bài hoặc dùng trong giờ luyện tập.",
    instructions: `## Cách thực hiện
1. Xác định mục tiêu, trình độ, thời gian làm bài và số trang mong muốn.
2. Viết hướng dẫn ngắn, một câu mẫu và bài tập từ cơ bản đến vận dụng. Chừa khoảng trả lời phù hợp với từng bài.
3. Giải hoặc đối chiếu từng câu. Ghi gợi ý cho bài khó và đặt phần đáp án ở cuối để giáo viên dễ tách khi in.

## Kết quả
Trả bản phiếu cho học sinh, đáp án và một câu nâng cao tùy chọn.

## Ví dụ yêu cầu
Soạn phiếu một trang A4 về phép chia có dư cho lớp 3, thời gian làm 15 phút.`,
  },
  {
    id: "nhan-xet-bai-lam",
    category: "day-hoc",
    title: "Nhận xét bài làm",
    summary: "Chỉ ra điểm làm tốt và bước cải thiện cụ thể.",
    description: "Dùng khi giáo viên muốn phản hồi dựa trên bài làm, yêu cầu đề bài và tiêu chí đánh giá đã cung cấp.",
    instructions: `## Cách thực hiện
1. Đối chiếu bài làm với yêu cầu đề bài và tiêu chí được cung cấp. Dùng đoạn trích ngắn từ bài làm để minh họa.
2. Nêu một điểm làm tốt và tối đa hai khía cạnh cần cải thiện. Mô tả hành động mà học sinh có thể thực hiện trong lần sửa.
3. Giữ giọng tôn trọng và phù hợp với lứa tuổi. Nếu thiếu thang điểm, tập trung vào nhận xét định tính.

## Kết quả
Trả lời nhận xét gửi học sinh và danh sách việc cần ưu tiên khi sửa bài.

## Ví dụ yêu cầu
Nhận xét bài văn nghị luận của học sinh lớp 8 theo tiêu chí luận điểm, dẫn chứng và liên kết đoạn.`,
  },

  {
    id: "lap-dan-y-thuyet-trinh",
    category: "thuyet-trinh",
    title: "Lập dàn ý thuyết trình",
    summary: "Chốt thông điệp, bố cục và thời lượng từng phần.",
    description: "Dùng khi người dùng có một chủ đề, đối tượng nghe và thời lượng để xây dựng dàn ý thuyết trình.",
    instructions: `## Cách thực hiện
1. Xác định người nghe, điều họ cần hiểu hoặc quyết định và thời gian có thể trình bày.
2. Viết thông điệp chính trong một câu. Xếp các ý hỗ trợ theo trình tự người nghe dễ theo dõi.
3. Phân thời lượng cho mở đầu, từng ý, kết luận và hỏi đáp nếu có. Gợi ý chuyển ý và bằng chứng cần chuẩn bị.

## Kết quả
Trả câu mở đầu, dàn ý có mốc thời gian, thông điệp kết và danh sách tư liệu cần bổ sung.

## Ví dụ yêu cầu
Lập dàn ý 8 phút để giới thiệu sáng kiến giảm lãng phí giấy cho đồng nghiệp.`,
  },
  {
    id: "soan-noi-dung-powerpoint",
    category: "thuyet-trinh",
    title: "Soạn nội dung PowerPoint",
    summary: "Chuẩn bị nội dung từng slide và ghi chú diễn giả.",
    description: "Dùng khi người dùng cần soạn nội dung slide cho PowerPoint hoặc Google Slides từ chủ đề, dàn ý hay tài liệu có sẵn.",
    instructions: `## Cách thực hiện
1. Xác định người nghe, mục tiêu, thời lượng và số slide. Bám vào nội dung đã cung cấp.
2. Mỗi slide truyền đạt một ý qua tiêu đề và vài gạch đầu dòng ngắn. Đưa phần giải thích thêm xuống ghi chú diễn giả.
3. Đề xuất hình, sơ đồ hoặc biểu đồ khi chúng giúp làm rõ ý. Ghi rõ số liệu và nguồn người dùng cần điền.

## Kết quả
Trả bảng gồm Slide, Tiêu đề, Nội dung trên slide, Hình gợi ý và Ghi chú diễn giả.

## Ví dụ yêu cầu
Soạn nội dung 8 slide PowerPoint giới thiệu thư viện trường cho học sinh mới, tổng thời lượng 10 phút.`,
  },
  {
    id: "viet-loi-thoai-thuyet-trinh",
    category: "thuyet-trinh",
    title: "Viết lời thoại thuyết trình",
    summary: "Viết lời nói tự nhiên theo từng slide.",
    description: "Dùng khi người dùng đã có bài thuyết trình hoặc dàn ý và muốn luyện với lời thoại theo thời lượng.",
    instructions: `## Cách thực hiện
1. Xác định phong cách người nói, loại sự kiện và các ý bắt buộc. Dùng thứ tự slide đã cung cấp.
2. Viết câu ngắn, dễ đọc thành tiếng. Thêm câu chuyển, điểm dừng và lời dẫn vào ví dụ hoặc minh họa.
3. Ước tính thời lượng từng phần. Đánh dấu đoạn có thể rút nếu thời gian bị giảm.

## Kết quả
Trả lời thoại theo slide, mốc thời gian ước tính và phần mở đầu, kết thúc có thể tập riêng.

## Ví dụ yêu cầu
Viết lời thoại 5 phút cho 6 slide giới thiệu dự án câu lạc bộ với giọng tự nhiên.`,
  },
  {
    id: "chuyen-bao-cao-thanh-slide",
    category: "thuyet-trinh",
    title: "Chuyển báo cáo thành slide",
    summary: "Rút kết quả chính và chọn hình thức trình bày số liệu.",
    description: "Dùng khi người dùng muốn trình bày tài liệu hoặc báo cáo dài dưới dạng slide để cập nhật, thảo luận hay ra quyết định.",
    instructions: `## Cách thực hiện
1. Xác định người nghe cần biết kết quả gì và cần quyết định điều gì. Trích số liệu cùng đơn vị, kỳ báo cáo và vị trí trong tài liệu.
2. Chọn nội dung chính cho phần trình bày và phần chi tiết cho phụ lục. Đề xuất dạng biểu đồ phù hợp với dữ liệu hiện có.
3. Dẫn rõ nguồn và điều kiện so sánh. Ghi phần dữ liệu thiếu để người dùng kiểm chứng trước khi trình bày.

## Kết quả
Trả đề cương slide gồm kết luận từng trang, số liệu minh họa, nguồn trong báo cáo và câu hỏi cần quyết định.

## Ví dụ yêu cầu
Chuyển báo cáo khảo sát nội bộ này thành 6 slide để trình bày cho nhóm quản lý trong 10 phút.`,
  },
  {
    id: "luyen-hoi-dap-thuyet-trinh",
    category: "thuyet-trinh",
    title: "Luyện hỏi đáp thuyết trình",
    summary: "Tập trả lời phản biện dựa trên nội dung đã có.",
    description: "Dùng khi người dùng chuẩn bị hỏi đáp sau bài thuyết trình, buổi bảo vệ hoặc buổi demo.",
    instructions: `## Cách thực hiện
1. Hỏi mục đích, đối tượng nghe và phần người nói còn lo. Đọc dàn ý hoặc slide do người dùng gửi.
2. Mô phỏng câu hỏi làm rõ, câu hỏi phản biện và câu hỏi về triển khai. Đặt một câu mỗi lượt rồi chờ trả lời.
3. Góp ý cách trả lời trực tiếp, dùng bằng chứng sát câu hỏi và nêu giới hạn của dữ liệu khi cần.

## Kết quả
Mỗi lượt trả nhận xét ngắn và một cách diễn đạt thử. Kết thúc bằng các câu khó cần luyện thêm.

## Ví dụ yêu cầu
Đóng vai người nghe và hỏi phản biện từng câu về bài trình bày dự án câu lạc bộ của tôi.`,
  },
  {
    id: "ra-soat-slide",
    category: "thuyet-trinh",
    title: "Rà soát và rút gọn slide",
    summary: "Giảm chữ, kiểm tra mạch trình bày và khả năng đọc.",
    description: "Dùng khi người dùng có slide hoặc bản nháp nội dung và cần rà lại trước khi trình chiếu.",
    instructions: `## Cách thực hiện
1. Đánh giá mạch bài theo người nghe, mục tiêu và thời lượng. Chỉ rõ slide có ý lặp hoặc thiếu kết nối.
2. Rút chữ bằng cách ưu tiên ý chính và đưa phần giải thích vào ghi chú. Với ảnh slide, kiểm tra độ tương phản, cỡ chữ và nhãn biểu đồ.
3. Xếp các chỉnh sửa theo mức ảnh hưởng. Giữ nguyên thông điệp và số liệu người dùng xác nhận.

## Kết quả
Trả bảng Slide, Vấn đề, Đề xuất sửa và Mức ưu tiên. Viết lại tối đa 3 slide cần chỉnh nhất.

## Ví dụ yêu cầu
Rà soát 12 slide này để rút bài từ 15 phút xuống 10 phút mà vẫn giữ đủ kết quả chính.`,
  },

  {
    id: "dinh-dang-van-ban-word",
    category: "van-ban",
    title: "Định dạng tài liệu Word",
    summary: "Sắp xếp tiêu đề, mục lục, bảng và số trang.",
    description: "Dùng khi người dùng cần tổ chức hoặc định dạng báo cáo, tài liệu học tập và hồ sơ trong Word hoặc Google Docs.",
    instructions: `## Cách thực hiện
1. Xác định loại tài liệu, công cụ đang dùng, yêu cầu định dạng và mẫu của nơi nhận nếu có.
2. Đề xuất cấp tiêu đề, kiểu đoạn, ngắt phần và cách đánh số nhất quán. Chỉ rõ vị trí mục lục, chú thích và phụ lục khi cần.
3. Rà bố cục theo bản xem trước khi in, kiểm tra bảng tràn trang, tiêu đề bị tách khỏi đoạn và các tham chiếu.

## Kết quả
Trả khung cấu trúc tài liệu và hướng dẫn định dạng theo thứ tự thao tác. Ghi rõ chỗ cần đối chiếu mẫu gốc.

## Ví dụ yêu cầu
Hướng dẫn định dạng báo cáo 12 trang trong Word để có mục lục tự động và số trang bắt đầu từ phần nội dung.`,
  },
  {
    id: "soan-van-ban-tu-ghi-chu",
    category: "van-ban",
    title: "Soạn văn bản từ ghi chú",
    summary: "Chuyển ý rời thành bản thảo mạch lạc.",
    description: "Dùng khi người dùng có gạch đầu dòng, ghi chú hoặc dàn ý và cần một văn bản hoàn chỉnh cho người đọc cụ thể.",
    instructions: `## Cách thực hiện
1. Xác định mục đích, người đọc, độ dài và loại văn bản. Gom các ghi chú theo nhóm ý.
2. Xây bố cục có tiêu đề mô tả, đoạn mở nêu mục đích và thân bài theo thứ tự hợp lý.
3. Giữ nguyên tên, ngày và số liệu. Đánh dấu phần thông tin người dùng cần điền hoặc xác nhận.

## Kết quả
Trả bản thảo hoàn chỉnh có thể dán vào trình soạn thảo và một mục ngắn nêu thông tin còn thiếu.

## Ví dụ yêu cầu
Từ các ghi chú này, viết hướng dẫn đăng ký câu lạc bộ dành cho sinh viên năm nhất.`,
  },
  {
    id: "soan-thong-bao-cong-van",
    category: "van-ban",
    title: "Soạn thông báo, công văn",
    summary: "Viết bản dự thảo theo mục đích và mẫu đơn vị.",
    description: "Dùng khi người dùng cần dự thảo thông báo, công văn hoặc văn bản gửi một đơn vị và có thông tin về người nhận.",
    instructions: `## Cách thực hiện
1. Xác định loại văn bản, đơn vị gửi, người nhận, mục đích, thời hạn và hành động cần người nhận thực hiện.
2. Áp dụng bố cục và cách trình bày từ mẫu của đơn vị nếu được cung cấp. Đưa nội dung chính lên đầu, nêu rõ ngày giờ, địa điểm và đầu mối.
3. Để trống phần chưa được xác nhận như số văn bản, căn cứ, chữ ký hoặc ngày ban hành bằng dấu ngoặc vuông.

## Kết quả
Trả bản dự thảo với các trường cần điền và danh sách chi tiết cần người có thẩm quyền duyệt.

## Ví dụ yêu cầu
Soạn thông báo đổi phòng họp ngày thứ Sáu gửi các tổ chuyên môn theo mẫu tôi cung cấp.`,
  },
  {
    id: "ra-loi-van-ban",
    category: "van-ban",
    title: "Rà lỗi và nhất quán văn bản",
    summary: "Kiểm tra thuật ngữ, đánh số, ngày và tham chiếu.",
    description: "Dùng khi người dùng cần soát một tài liệu trước khi in, phê duyệt hoặc gửi cho người đọc.",
    instructions: `## Cách thực hiện
1. Kiểm tra chính tả, khoảng trắng, dấu câu và kiểu viết tiêu đề. Ghi vị trí các lỗi để người viết dễ đối chiếu.
2. Đối chiếu tên riêng, chữ viết tắt, ngày, đơn vị, cách đánh số và tham chiếu bảng, hình hoặc phụ lục.
3. Đánh dấu các chỗ mâu thuẫn cần xác nhận. Giữ nguyên nội dung gốc khi chưa đủ căn cứ để sửa.

## Kết quả
Trả bảng Vị trí, Nội dung gốc, Đề xuất sửa và Lý do. Ghi riêng những chỗ cần tác giả xác nhận.

## Ví dụ yêu cầu
Soát báo cáo này trước khi gửi. Kiểm tra kỹ ngày họp, số mục và tên gọi của ba phòng ban.`,
  },
  {
    id: "tao-bieu-mau-dien-thong-tin",
    category: "van-ban",
    title: "Tạo biểu mẫu điền thông tin",
    summary: "Thiết kế trường nhập, lựa chọn và hướng dẫn điền.",
    description: "Dùng khi người dùng muốn tạo mẫu đăng ký, phiếu yêu cầu hoặc biểu mẫu nội bộ bằng Word, Docs hoặc Forms.",
    instructions: `## Cách thực hiện
1. Xác định đối tượng điền, mục đích, nơi tiếp nhận và dữ liệu thực sự cần thu thập.
2. Nhóm các trường theo chủ đề. Ghi trường bắt buộc, định dạng và tùy chọn cho mỗi câu. Đưa ví dụ cho trường dễ hiểu nhầm.
3. Kiểm tra quy trình nộp, thời hạn và phần xác nhận. Nếu dùng bản in, chừa khoảng viết và ký phù hợp.

## Kết quả
Trả biểu mẫu có thể sao chép và bảng cấu hình trường khi người dùng cần tạo biểu mẫu trực tuyến.

## Ví dụ yêu cầu
Tạo phiếu đăng ký phòng họp nội bộ gồm thời gian, số người, thiết bị cần và người liên hệ.`,
  },
  {
    id: "soan-bao-cao-co-cau-truc",
    category: "van-ban",
    title: "Soạn báo cáo có cấu trúc",
    summary: "Viết báo cáo có bằng chứng, nhận định và kiến nghị.",
    description: "Dùng khi người dùng muốn chuyển dữ liệu, kết quả quan sát hoặc ghi chú công việc thành báo cáo có thể gửi duyệt.",
    instructions: `## Cách thực hiện
1. Xác định mục đích, kỳ báo cáo, phạm vi và người nhận. Làm rõ họ cần đọc để nắm tình hình hay ra quyết định.
2. Tổ chức bản thảo theo tổng quan, kết quả, phân tích và kiến nghị. Gắn số liệu với nguồn, đơn vị và kỳ liên quan.
3. Phân biệt dữ kiện với nhận định. Đánh dấu thông tin thiếu và đề xuất hành động dựa trên kết quả đã trình bày.

## Kết quả
Trả bản báo cáo với đề mục rõ ràng, tóm tắt ngắn ở đầu và danh sách phụ lục cần đính kèm.

## Ví dụ yêu cầu
Viết báo cáo tổng kết hoạt động thư viện học kỳ này từ bảng lượt mượn sách và ghi chú của thủ thư.`,
  },

  {
    id: "lap-bang-theo-doi-cong-viec",
    category: "van-phong",
    title: "Lập bảng theo dõi công việc",
    summary: "Tổ chức tiến độ, hạn và người phụ trách trên Excel.",
    description: "Dùng khi người dùng muốn dựng bảng theo dõi công việc bằng Excel hoặc Google Sheets cho cá nhân hay nhóm.",
    instructions: `## Cách thực hiện
1. Xác định các loại công việc, người phụ trách, trạng thái, cách đặt hạn và thông tin cần xem mỗi tuần.
2. Đề xuất cột, giá trị chọn sẵn và vài dòng ví dụ. Thiết kế cách lọc việc quá hạn, sắp đến hạn và đã xong.
3. Nếu cần công thức hoặc định dạng có điều kiện, ghi ô bắt đầu, phạm vi áp dụng và cách xử lý giá trị trống cho công cụ đang dùng.

## Kết quả
Trả cấu trúc bảng, trạng thái chuẩn, dữ liệu mẫu và cách thiết lập để người dùng có thể tạo tệp.

## Ví dụ yêu cầu
Thiết kế bảng Excel theo dõi 30 việc cho nhóm hành chính, tô nổi việc còn mở đã quá hạn.`,
  },
  {
    id: "viet-cong-thuc-excel",
    category: "van-phong",
    title: "Viết công thức Excel",
    summary: "Viết công thức theo cột, điều kiện và kết quả mong muốn.",
    description: "Dùng khi người dùng cần công thức tính toán, tra cứu, đếm theo điều kiện hoặc xử lý chuỗi trong Excel hay Google Sheets.",
    instructions: `## Cách thực hiện
1. Hỏi ứng dụng, phạm vi cột, dấu phân cách và vài dòng dữ liệu mẫu. Xác định ô cần nhập công thức và kết quả mong muốn.
2. Viết công thức theo đúng tham chiếu và loại dữ liệu. Xử lý ô trống, giá trị trùng hoặc trường hợp chưa tìm thấy theo yêu cầu.
3. Tính thử bằng dữ liệu mẫu. Giải thích đoạn cần đổi khi mở rộng bảng hoặc sao chép công thức.

## Kết quả
Trả công thức có thể dán, ô áp dụng, giải thích ngắn và hai ca đối chiếu kết quả.

## Ví dụ yêu cầu
Viết công thức Excel tính số yêu cầu quá hạn theo người phụ trách trong bảng có cột B là người, E là hạn và F là trạng thái.`,
  },
  {
    id: "tong-hop-du-lieu-van-phong",
    category: "van-phong",
    title: "Tổng hợp dữ liệu báo cáo",
    summary: "Tạo bảng tổng hợp theo nhóm, kỳ và chỉ số.",
    description: "Dùng khi người dùng cần tổng hợp bảng chấm công, danh mục, yêu cầu hoặc dữ liệu vận hành từ một hay nhiều trang tính.",
    instructions: `## Cách thực hiện
1. Xác định nguồn dữ liệu, trường định danh, kỳ báo cáo, chỉ số và mức chi tiết cần tổng hợp.
2. Chuẩn hóa tên cột và đơn vị. Đề xuất PivotTable, hàm tổng hợp hoặc thao tác ghép bảng phù hợp với dữ liệu.
3. Đối chiếu tổng, số dòng và điều kiện lọc với dữ liệu nguồn. Ghi riêng các trường hợp trùng hoặc chưa phân nhóm.

## Kết quả
Trả cấu trúc bảng tổng hợp, cách thực hiện từng bước và các phép đối chiếu trước khi dùng kết quả.

## Ví dụ yêu cầu
Tổng hợp yêu cầu hỗ trợ từ ba trang tính Excel thành bảng theo từng tuần, phòng ban và trạng thái.`,
  },
  {
    id: "lap-bien-ban-cuoc-hop",
    category: "van-phong",
    title: "Lập biên bản cuộc họp",
    summary: "Ghi quyết định, đầu việc, người phụ trách và hạn.",
    description: "Dùng khi người dùng có ghi chú hoặc bản chép cuộc họp và cần lập biên bản gửi người tham gia.",
    instructions: `## Cách thực hiện
1. Ghi thời gian, địa điểm, thành phần và mục đích từ nguồn đã cung cấp.
2. Tóm tắt nội dung theo từng chủ đề. Tách phương án đang thảo luận, quyết định đã chốt và việc cần theo dõi.
3. Chuyển mỗi cam kết cụ thể thành đầu việc. Ghi «Chưa xác nhận» khi thiếu người phụ trách hoặc thời hạn.

## Kết quả
Trả biên bản có phần thông tin cuộc họp, kết luận và bảng Đầu việc, Người phụ trách, Hạn, Trạng thái.

## Ví dụ yêu cầu
Lập biên bản từ ghi chú họp này để mọi người duyệt, tập trung vào quyết định và việc cần làm tuần tới.`,
  },
  {
    id: "soan-quy-trinh-van-phong",
    category: "van-phong",
    title: "Soạn quy trình văn phòng",
    summary: "Chuẩn hóa bước làm, người xử lý và cách bàn giao.",
    description: "Dùng khi người dùng muốn ghi thành quy trình những việc lặp lại như tiếp nhận yêu cầu, cấp vật tư hoặc xử lý hồ sơ.",
    instructions: `## Cách thực hiện
1. Xác định sự kiện bắt đầu, đầu vào, người liên quan và dấu hiệu quy trình hoàn tất.
2. Viết từng bước theo thứ tự, ghi người thực hiện, nơi cập nhật kết quả, điều kiện chuyển bước và thời hạn đã xác nhận.
3. Mô tả cách xử lý hồ sơ thiếu thông tin hoặc cần phê duyệt thêm. Để người phụ trách xác nhận các quy tắc chưa rõ.

## Kết quả
Trả quy trình dạng bảng và một danh sách kiểm tra ngắn cho người thực hiện hằng ngày.

## Ví dụ yêu cầu
Soạn quy trình tiếp nhận và xử lý yêu cầu cấp thiết bị văn phòng cho nhân viên mới.`,
  },
  {
    id: "chuan-bi-ho-so-ban-giao",
    category: "van-phong",
    title: "Chuẩn bị hồ sơ bàn giao",
    summary: "Tổng hợp việc đang làm, tài liệu và đầu mối liên hệ.",
    description: "Dùng khi người dùng chuẩn bị bàn giao một vị trí, dự án hoặc phần việc cho đồng nghiệp.",
    instructions: `## Cách thực hiện
1. Thu thập đầu việc, tài liệu, mốc thời gian, người liên quan và những vấn đề đang chờ giải quyết.
2. Phân nhóm theo việc định kỳ, việc còn mở, tài liệu tham chiếu và quyền truy cập cần cấp qua kênh của đơn vị.
3. Ghi bước tiếp theo cho từng việc và người có thể hỗ trợ. Đề xuất thứ tự người nhận nên kiểm tra trong tuần đầu.

## Kết quả
Trả bản bàn giao, bảng việc còn mở và danh sách xác nhận người giao, người nhận cần đối chiếu.

## Ví dụ yêu cầu
Soạn hồ sơ bàn giao công việc trợ lý dự án từ danh sách tài liệu và đầu việc hiện tại của tôi.`,
  },
] as const;
