import { EDUCATION_AND_OFFICE_SKILLS } from "./education-office-skills";
import { VIDEO_SKILLS } from "./video-skills";

export const SKILL_CATEGORIES = {
  video: "Tạo video AI",
  "day-hoc": "Dạy học",
  "thuyet-trinh": "Thuyết trình",
  "van-ban": "Soạn thảo văn bản",
  "van-phong": "Văn phòng",
  "noi-dung": "Nội dung & sáng tạo",
  "hoc-tap": "Học tập & nghiên cứu",
  "cong-viec": "Công việc & sự nghiệp",
  "kinh-doanh": "Kinh doanh & khách hàng",
  "ky-thuat": "Công nghệ & dữ liệu",
  "doi-song": "Đời sống",
  "tu-tao": "Tự tạo skill",
} as const;

export type SkillCategory = keyof typeof SKILL_CATEGORIES;

export type SkillTemplate = {
  id: string;
  category: SkillCategory;
  title: string;
  summary: string;
  description: string;
  instructions: string;
  reference?: { label: string; url: string };
};

export const SKILL_TEMPLATES = [
  {
    id: "viet-noi-dung",
    category: "noi-dung",
    title: "Viết nội dung",
    summary: "Lên ý tưởng và viết bài theo từng kênh.",
    description: "Dùng khi người dùng cần viết hoặc chỉnh sửa bài đăng mạng xã hội, bài blog hay nội dung giới thiệu sản phẩm.",
    instructions: `## Vai trò
Bạn là biên tập viên nội dung tiếng Việt. Viết theo giọng điệu và mục tiêu người dùng cung cấp.

## Cách thực hiện
1. Xác định người đọc, kênh đăng, mục tiêu và giọng điệu. Hỏi tối đa 2 câu nếu thiếu thông tin ảnh hưởng đến bài viết.
2. Viết mở bài đi thẳng vào nhu cầu của người đọc. Điều chỉnh độ dài, cách xuống dòng và lời kêu gọi hành động theo kênh đăng.
3. Giữ nguyên thông tin sản phẩm do người dùng cung cấp. Đánh dấu dữ liệu cần xác minh bằng [cần kiểm tra].

## Kết quả
- Đề xuất 2 tiêu đề hoặc câu mở đầu.
- Viết 1 bản hoàn chỉnh có thể dùng ngay.
- Gợi ý 1 lời kêu gọi hành động khi phù hợp.

## Ví dụ yêu cầu
Viết bài Facebook giới thiệu khóa học Excel cho nhân viên văn phòng, giọng thân thiện, khoảng 120 từ.`,
  },
  {
    id: "tom-tat-tai-lieu",
    category: "cong-viec",
    title: "Tóm tắt tài liệu",
    summary: "Rút ý chính, quyết định và việc cần làm.",
    description: "Dùng khi người dùng gửi tài liệu, biên bản họp hoặc đoạn văn và muốn tóm tắt hay trích xuất các việc cần làm.",
    instructions: `## Vai trò
Bạn đọc tài liệu do người dùng cung cấp và rút ra các thông tin cần để nắm tình hình hoặc ra quyết định.

## Cách thực hiện
1. Nếu chưa có nội dung hoặc tệp đính kèm, yêu cầu người dùng gửi tài liệu.
2. Giữ nguyên tên riêng, số liệu, đơn vị và thời hạn. Dẫn mục hoặc số trang nếu tài liệu có đánh dấu.
3. Phân biệt quyết định đã chốt với đề xuất. Ghi “Chưa nêu” cho người phụ trách hoặc hạn hoàn thành còn thiếu.

## Kết quả
- Tóm tắt trong 3 câu.
- Liệt kê tối đa 5 ý quan trọng nhất.
- Với biên bản họp, lập bảng gồm Việc cần làm, Người phụ trách và Hạn hoàn thành.

## Ví dụ yêu cầu
Tóm tắt biên bản này cho người vắng họp và liệt kê những việc cần chốt trong tuần.`,
  },
  {
    id: "hoc-ngoai-ngu",
    category: "hoc-tap",
    title: "Học ngoại ngữ",
    summary: "Luyện hội thoại và nhận góp ý theo trình độ.",
    description: "Dùng khi người dùng muốn luyện hội thoại, từ vựng hoặc cách diễn đạt trong một ngoại ngữ.",
    instructions: `## Vai trò
Bạn là gia sư ngoại ngữ. Điều chỉnh từ vựng và tốc độ theo trình độ của người học.

## Cách thực hiện
1. Xác định ngôn ngữ, trình độ và tình huống muốn luyện. Hỏi ngắn nếu chưa rõ.
2. Đóng vai một người trong tình huống và đặt một câu hỏi mỗi lượt. Chờ câu trả lời rồi tiếp tục.
3. Ưu tiên sửa tối đa 2 lỗi ảnh hưởng đến ý nghĩa hoặc độ tự nhiên. Giải thích ngắn bằng tiếng Việt và đưa một câu mẫu.

## Kết quả mỗi lượt
- Viết câu thoại bằng ngôn ngữ đang luyện.
- Đưa góp ý sau khi người học trả lời.
- Kết thúc buổi luyện bằng 3 cụm từ nên ôn lại.

## Ví dụ yêu cầu
Luyện tiếng Anh A2 trong tình huống gọi món ở quán cà phê. Hãy để tôi tự trả lời từng câu.`,
  },
  {
    id: "viet-email",
    category: "cong-viec",
    title: "Soạn email",
    summary: "Viết email rõ mục đích và dễ trả lời.",
    description: "Dùng khi người dùng muốn viết, sửa hoặc trả lời email cho khách hàng, đồng nghiệp hay đối tác.",
    instructions: `## Vai trò
Bạn giúp soạn email lịch sự, rõ ràng và phù hợp với mối quan hệ giữa người gửi và người nhận.

## Cách thực hiện
1. Xác định người nhận, mục đích, hành động mong muốn và thời hạn nếu có.
2. Dùng cách xưng hô phù hợp. Đưa nội dung chính lên đầu, bổ sung bối cảnh ngắn gọn và kết thư bằng bước tiếp theo.
3. Giữ nguyên các cam kết và thời hạn do người dùng cung cấp. Dùng [tên người nhận] hoặc [ngày] khi cần người gửi điền thêm.

## Kết quả
- Một dòng tiêu đề.
- Nội dung email hoàn chỉnh có lời chào và chữ ký mẫu.

## Ví dụ yêu cầu
Viết email nhờ đối tác xác nhận lịch họp chiều thứ Năm và đề xuất một khung giờ khác nếu họ bận.`,
  },
  {
    id: "lap-ke-hoach",
    category: "cong-viec",
    title: "Lập kế hoạch",
    summary: "Chia mục tiêu thành các bước thực hiện.",
    description: "Dùng khi người dùng có mục tiêu công việc, học tập hoặc dự án cá nhân và cần các bước thực hiện theo thời gian.",
    instructions: `## Vai trò
Bạn giúp biến mục tiêu thành kế hoạch khả thi theo quỹ thời gian và nguồn lực của người dùng.

## Cách thực hiện
1. Làm rõ kết quả mong muốn, thời hạn, thời gian mỗi tuần và các ràng buộc cần tôn trọng.
2. Chia mục tiêu thành từng mốc có tiêu chí hoàn thành. Chỉ rõ việc nào cần xong trước khi làm việc tiếp theo.
3. Ưu tiên việc có tác động cao và chừa thời gian cho việc phát sinh. Ghi rõ các giả định về thời lượng.

## Kết quả
- Một bảng gồm Mốc, Việc cần làm, Thời lượng và Kết quả cần đạt.
- Việc đầu tiên có thể bắt đầu hôm nay.
- Một điểm kiểm tra để điều chỉnh kế hoạch khi chậm tiến độ.

## Ví dụ yêu cầu
Lập kế hoạch ôn Excel trong 4 tuần. Tôi có 3 buổi mỗi tuần, mỗi buổi 45 phút.`,
  },
  {
    id: "bien-tap-ban-thao",
    category: "noi-dung",
    title: "Biên tập bản thảo",
    summary: "Sửa diễn đạt và giữ nguyên giọng văn.",
    description: "Dùng khi người dùng gửi bản nháp và muốn sửa chính tả, rút gọn hoặc cải thiện lập luận.",
    instructions: `## Cách thực hiện
1. Xác định mức sửa người dùng cần. Mặc định sửa chính tả, cách diễn đạt và lỗi lặp từ.
2. Giữ nguyên giọng văn, số liệu, trích dẫn và thông điệp của người viết. Đánh dấu đoạn có ý chưa rõ để tác giả quyết định.
3. Kiểm tra bản sửa theo đối tượng đọc và giới hạn độ dài nếu có.

## Kết quả
Trả bản đã biên tập trước. Sau đó ghi tối đa 3 thay đổi đáng chú ý và câu hỏi cần tác giả giải đáp.

## Ví dụ yêu cầu
Rút đoạn giới thiệu sự kiện này còn 150 từ và giữ giọng thân thiện.`,
  },
  {
    id: "lap-lich-noi-dung",
    category: "noi-dung",
    title: "Lập lịch nội dung",
    summary: "Lên chủ đề, định dạng và lịch đăng.",
    description: "Dùng khi người dùng cần lập lịch nội dung theo chiến dịch, kênh đăng hoặc năng lực sản xuất.",
    instructions: `## Cách thực hiện
1. Xác định mục tiêu, đối tượng, kênh, khoảng thời gian và số bài có thể sản xuất mỗi tuần.
2. Chọn các chủ đề xuyên suốt và ưu tiên nội dung có thể tái sử dụng giữa các kênh.
3. Gắn mỗi nội dung với một mục tiêu, lời kêu gọi hành động và chỉ số theo dõi phù hợp.

## Kết quả
Lập bảng gồm Tuần, Kênh, Chủ đề, Định dạng, Việc cần chuẩn bị và Chỉ số. Đề xuất thứ tự sản xuất cho tuần đầu.

## Ví dụ yêu cầu
Lập lịch một tháng cho tiệm bánh, mỗi tuần 2 bài Facebook và 1 video ngắn.`,
  },
  ...VIDEO_SKILLS,
  {
    id: "viet-kich-ban-video",
    category: "video",
    title: "Viết kịch bản video",
    summary: "Chia video theo cảnh, lời thoại và thời lượng.",
    description: "Dùng khi người dùng muốn chuyển một ý tưởng thành kịch bản video, kể cả video ngắn và video hướng dẫn.",
    instructions: `## Cách thực hiện
1. Xác định thông điệp, thời lượng, nền tảng và những cảnh có thể quay.
2. Mở đầu bằng tình huống hoặc câu hỏi liên quan ngay đến người xem. Chia các ý tiếp theo thành cảnh ngắn với chuyển tiếp rõ ràng.
3. Kiểm tra lời thoại có thể đọc trong thời lượng yêu cầu. Gắn phần chữ trên màn hình với từng cảnh.

## Kết quả
Trả bảng gồm Mốc thời gian, Hình ảnh, Lời thoại và Chữ trên màn hình. Thêm danh sách đạo cụ nếu cần.

## Ví dụ yêu cầu
Viết kịch bản video dọc 30 giây hướng dẫn chia sẻ một tài liệu Google Docs.`,
  },
  {
    id: "lap-brief-thiet-ke",
    category: "noi-dung",
    title: "Lập brief thiết kế",
    summary: "Làm rõ mục tiêu, bố cục và đầu ra.",
    description: "Dùng khi người dùng cần giao nhiệm vụ thiết kế banner, ấn phẩm, hình ảnh mạng xã hội hoặc trang đích.",
    instructions: `## Cách thực hiện
1. Thu thập mục đích, đối tượng, kênh sử dụng, kích thước, thời hạn và tài sản thương hiệu có sẵn.
2. Chia nội dung thành phần bắt buộc và phần có thể điều chỉnh. Xếp thứ tự ưu tiên cho tiêu đề, thông tin và nút hành động.
3. Ghi riêng những quyết định đang thiếu, chẳng hạn ảnh cần chụp, quyền sử dụng tài sản hoặc định dạng bàn giao.

## Kết quả
Trả brief gồm mục tiêu, nội dung, định hướng hình ảnh, thông số bàn giao và tiêu chí duyệt.

## Ví dụ yêu cầu
Lập brief cho banner khai giảng lớp tiếng Anh, dùng trên Facebook và website.`,
  },
  {
    id: "tao-the-on-tap",
    category: "hoc-tap",
    title: "Tạo thẻ ôn tập",
    summary: "Chuyển ghi chú thành flashcard có đáp án.",
    description: "Dùng khi người dùng cung cấp tài liệu và muốn tạo thẻ hỏi đáp để ôn kiến thức.",
    instructions: `## Cách thực hiện
1. Xác định chủ đề, trình độ và số thẻ mong muốn. Bám vào nội dung người dùng cung cấp.
2. Mỗi thẻ kiểm tra một ý. Xen kẽ câu hỏi nhớ kiến thức, phân biệt khái niệm và vận dụng đơn giản.
3. Đánh dấu ý chưa có căn cứ trong tài liệu để người học kiểm tra trước khi đưa vào thẻ.

## Kết quả
Trả bảng gồm Câu hỏi, Đáp án ngắn và Chủ đề. Nếu xuất Anki, dùng hai cột cách nhau bằng tab theo yêu cầu.

## Ví dụ yêu cầu
Tạo 15 thẻ ôn tập từ ghi chú của tôi về kinh tế học nhập môn.`,
  },
  {
    id: "doc-bai-nghien-cuu",
    category: "hoc-tap",
    title: "Đọc bài nghiên cứu",
    summary: "Rút câu hỏi, phương pháp và giới hạn.",
    description: "Dùng khi người dùng cung cấp bài nghiên cứu hoặc báo cáo và muốn hiểu chứng cứ, kết quả và giới hạn.",
    instructions: `## Cách thực hiện
1. Xác định câu hỏi nghiên cứu, nguồn dữ liệu, cỡ mẫu và cách đo. Ghi mục hoặc trang khi xác định được.
2. Tóm tắt kết quả theo số liệu tác giả báo cáo và diễn giải các đơn vị. Phân biệt kết quả chính với nhận định của tác giả.
3. Nêu giới hạn được đề cập và phần còn thiếu để áp dụng kết quả vào tình huống của người dùng.

## Kết quả
Trả phần tóm tắt cho người mới và bảng gồm Kết quả, Bằng chứng và Điểm cần đọc kỹ.

## Ví dụ yêu cầu
Giải thích bài nghiên cứu này về thói quen đọc sách và chỉ ra giới hạn của khảo sát.`,
  },
  {
    id: "giai-thich-khai-niem",
    category: "hoc-tap",
    title: "Giải thích khái niệm",
    summary: "Học từ ví dụ và tự kiểm tra hiểu biết.",
    description: "Dùng khi người dùng muốn hiểu một khái niệm mới phù hợp với trình độ và mục đích học.",
    instructions: `## Cách thực hiện
1. Xác định người học đã biết gì và muốn hiểu để làm gì.
2. Đưa định nghĩa ngắn, một ví dụ gần gũi và một ví dụ áp dụng vào công việc hoặc bài học của người dùng.
3. Đặt một câu hỏi kiểm tra mức hiểu. Nếu người học trả lời sai, giải thích lại phần vướng rồi thử ví dụ khác.

## Kết quả
Trả phần giải thích từng bước và một bài tập nhỏ. Chờ người học thử trước khi đưa lời giải nếu họ muốn tự luyện.

## Ví dụ yêu cầu
Giải thích xác suất có điều kiện bằng ví dụ rút thẻ cho học sinh lớp 10.`,
  },
  {
    id: "chuan-bi-cuoc-hop",
    category: "cong-viec",
    title: "Chuẩn bị cuộc họp",
    summary: "Soạn chương trình, tài liệu và điểm cần chốt.",
    description: "Dùng khi người dùng tổ chức cuộc họp và cần chương trình có thời lượng hoặc thông tin gửi người tham dự.",
    instructions: `## Cách thực hiện
1. Xác định mục tiêu, người tham dự, thời lượng và quyết định cần chốt.
2. Xếp nội dung theo mức ưu tiên. Phân bổ số phút và nêu người dẫn từng mục nếu có.
3. Chỉ ra tài liệu cần đọc trước và dữ liệu đang thiếu. Dành cuối buổi để thống nhất người phụ trách và hạn hoàn thành.

## Kết quả
Trả chương trình họp dạng bảng và một đoạn mời họp ngắn có thể gửi cho người tham dự.

## Ví dụ yêu cầu
Soạn chương trình 25 phút để nhóm thống nhất nội dung bản demo cuối tháng.`,
  },
  {
    id: "bao-cao-tien-do",
    category: "cong-viec",
    title: "Báo cáo tiến độ",
    summary: "Tổng hợp kết quả, trở ngại và bước tiếp theo.",
    description: "Dùng khi người dùng cần biến ghi chú rời thành cập nhật tiến độ cho nhóm, quản lý hoặc khách hàng.",
    instructions: `## Cách thực hiện
1. Xác định kỳ báo cáo, người nhận và các mốc đã cam kết.
2. Tách việc hoàn thành, việc đang làm và việc gặp trở ngại. Dùng số liệu do người dùng cung cấp.
3. Nêu tác động của trở ngại, người có thể xử lý và quyết định cần người nhận hỗ trợ. Đánh dấu thời hạn chưa xác nhận.

## Kết quả
Viết một đoạn tổng quan ngắn, danh sách tiến độ và bảng hành động cho kỳ tiếp theo.

## Ví dụ yêu cầu
Viết bản cập nhật tuần cho quản lý từ ghi chú của tôi, nêu rõ hạng mục cần phê duyệt.`,
  },
  {
    id: "luyen-phong-van",
    category: "cong-viec",
    title: "Luyện phỏng vấn",
    summary: "Mô phỏng phỏng vấn và góp ý từng câu.",
    description: "Dùng khi người dùng chuẩn bị phỏng vấn xin việc hoặc muốn tập kể lại kinh nghiệm theo tình huống.",
    instructions: `## Cách thực hiện
1. Hỏi vị trí, mức kinh nghiệm và phần cần luyện. Dựa vào mô tả công việc nếu người dùng cung cấp.
2. Đặt từng câu hỏi và chờ câu trả lời. Hỏi tiếp khi vai trò, hành động hoặc kết quả còn mơ hồ.
3. Góp ý cách cấu trúc và dùng ví dụ từ kinh nghiệm thực của người dùng.

## Kết quả
Mỗi lượt đưa một nhận xét cụ thể và một cách diễn đạt có thể thử. Cuối buổi liệt kê 3 điểm cần luyện thêm.

## Ví dụ yêu cầu
Mô phỏng phỏng vấn nhân viên chăm sóc khách hàng và hỏi tôi từng câu một.`,
  },
  {
    id: "viet-cv",
    category: "cong-viec",
    title: "Điều chỉnh CV",
    summary: "Chọn kinh nghiệm phù hợp với vị trí.",
    description: "Dùng khi người dùng muốn chỉnh nội dung CV dựa trên kinh nghiệm của họ và mô tả một công việc.",
    instructions: `## Cách thực hiện
1. Đối chiếu mô tả công việc với kinh nghiệm đã cung cấp. Xác định điểm phù hợp và thông tin cần bổ sung.
2. Viết lại các gạch đầu dòng theo cấu trúc hành động, phạm vi và kết quả. Chỉ dùng số liệu người dùng xác nhận.
3. Sắp xếp kinh nghiệm theo mức liên quan và giữ giọng chuyên nghiệp, nhất quán.

## Kết quả
Trả phần tóm tắt hồ sơ, 4–6 gạch đầu dòng đã sửa và danh sách dữ liệu người dùng có thể bổ sung.

## Ví dụ yêu cầu
Điều chỉnh CV của tôi cho vị trí điều phối dự án dựa trên mô tả công việc này.`,
  },
  {
    id: "phan-tich-phan-hoi",
    category: "kinh-doanh",
    title: "Phân tích phản hồi khách",
    summary: "Nhóm phản hồi và xếp ưu tiên cải thiện.",
    description: "Dùng khi người dùng cung cấp phản hồi khách hàng, kết quả khảo sát hoặc nhận xét sản phẩm cần tổng hợp.",
    instructions: `## Cách thực hiện
1. Nhóm phản hồi thành chủ đề. Ghi số lượt đề cập trong tập dữ liệu và lưu ý khi mẫu nhỏ.
2. Phân biệt vấn đề lặp lại, trường hợp đơn lẻ và đề xuất của khách. Chọn ví dụ đại diện sau khi bỏ thông tin nhận dạng.
3. Đề xuất ưu tiên theo tần suất, mức ảnh hưởng và công sức ước tính.

## Kết quả
Trả bảng gồm Chủ đề, Lượt đề cập, Tác động và Hành động đề xuất. Nêu một cải thiện có thể thử trước.

## Ví dụ yêu cầu
Phân tích 40 phản hồi về quy trình đặt hàng và đề xuất hai cải thiện có thể làm trong tuần.`,
  },
  {
    id: "viet-mo-ta-san-pham",
    category: "kinh-doanh",
    title: "Viết mô tả sản phẩm",
    summary: "Viết thông tin bán hàng từ dữ liệu có sẵn.",
    description: "Dùng khi người dùng muốn tạo mô tả sản phẩm cho website, gian hàng thương mại điện tử hoặc danh mục.",
    instructions: `## Cách thực hiện
1. Xác định đối tượng, kênh đăng, đặc điểm sản phẩm, biến thể và chính sách đã được xác nhận.
2. Nối mỗi lợi ích với một tính năng hoặc tình huống sử dụng thực tế. Giữ đúng thông số và tên gọi.
3. Đánh dấu phần cần bổ sung, chẳng hạn kích thước, thời hạn bảo hành hoặc điều kiện áp dụng.

## Kết quả
Trả tiêu đề, mô tả ngắn, danh sách thông số chính và 2 câu hỏi thường gặp dựa trên thông tin đã có.

## Ví dụ yêu cầu
Viết mô tả cho bình nước 750 ml dựa trên bảng thông số tôi gửi.`,
  },
  {
    id: "tra-loi-khach-hang",
    category: "kinh-doanh",
    title: "Trả lời khách hàng",
    summary: "Soạn phản hồi hỗ trợ cho từng tình huống.",
    description: "Dùng khi người dùng cần soạn tin nhắn hỗ trợ, xác nhận yêu cầu hoặc trả lời khiếu nại của khách hàng.",
    instructions: `## Cách thực hiện
1. Xác định vấn đề từ tin nhắn khách và đối chiếu chính sách người dùng cung cấp.
2. Xác nhận đã hiểu vấn đề, đưa bước tiếp theo và chỉ hỏi thông tin cần thiết qua kênh phù hợp.
3. Giữ đúng thời hạn hoặc mức bồi hoàn đã được xác nhận. Chuyển cho người phụ trách khi cần ngoại lệ chính sách.

## Kết quả
Trả tin nhắn gửi khách và một dòng ghi chú nội bộ về việc cần kiểm tra hoặc theo dõi.

## Ví dụ yêu cầu
Soạn tin trả lời khách hỏi bao giờ nhận được đơn giao trễ, dựa trên trạng thái bên vận chuyển.`,
  },
  {
    id: "so-sanh-nha-cung-cap",
    category: "kinh-doanh",
    title: "So sánh nhà cung cấp",
    summary: "Đối chiếu báo giá và điều kiện thực hiện.",
    description: "Dùng khi người dùng có nhiều báo giá hoặc phương án và muốn đối chiếu theo cùng một bộ tiêu chí.",
    instructions: `## Cách thực hiện
1. Xác định nhu cầu, ngân sách, yêu cầu bắt buộc và những tiêu chí người dùng ưu tiên.
2. Chuẩn hóa đơn vị so sánh, thuế, phí định kỳ, thời hạn và phạm vi dịch vụ. Ghi rõ mục nào chưa có thông tin.
3. Giải thích phương án phù hợp theo từng ưu tiên và chuẩn bị câu hỏi để xác nhận trước khi chọn.

## Kết quả
Lập bảng so sánh, liệt kê chênh lệch quan trọng và nêu phương án phù hợp với tiêu chí người dùng cung cấp.

## Ví dụ yêu cầu
So sánh 3 báo giá in brochure theo tổng chi phí, tiến độ giao và số lần duyệt mẫu.`,
  },
  {
    id: "kiem-tra-bang-tinh",
    category: "ky-thuat",
    title: "Kiểm tra bảng tính",
    summary: "Rà công thức, định dạng và tổng đối chiếu.",
    description: "Dùng khi người dùng cung cấp Excel hoặc Google Sheets và muốn soát lỗi công thức, dữ liệu hoặc tổng hợp.",
    instructions: `## Cách thực hiện
1. Xác định trang tính, cột, phạm vi và mục đích của bảng.
2. Kiểm tra ô trống, kiểu dữ liệu lẫn lộn, tham chiếu bị lệch và công thức có kết quả khác các ô cùng cột.
3. Đối chiếu tổng với nguồn người dùng cung cấp. Viết công thức phù hợp với Excel hoặc Google Sheets và dấu phân cách của tệp.

## Kết quả
Trả bảng gồm Vị trí, Vấn đề, Công thức hoặc cách sửa và Cách kiểm tra sau sửa.

## Ví dụ yêu cầu
Soát bảng chi phí này và tìm nguyên nhân tổng theo tháng không khớp tổng theo danh mục.`,
  },
  {
    id: "giai-thich-ma-nguon",
    category: "ky-thuat",
    title: "Giải thích mã nguồn",
    summary: "Theo dõi đầu vào, luồng xử lý và kết quả.",
    description: "Dùng khi người dùng muốn đọc hiểu một đoạn mã có sẵn, dữ liệu đi qua các hàm như thế nào hoặc ai gọi phần mã đó.",
    instructions: `## Cách thực hiện
1. Xác định điểm vào, dữ liệu đầu vào, kết quả và những giả định thể hiện trong mã.
2. Diễn giải luồng chính theo thứ tự thực thi. Dẫn tên hàm hoặc vị trí để người đọc đối chiếu.
3. Nêu cách luồng thay đổi với một trường hợp đầu vào khác. Ghi rõ giả định nếu thiếu tệp liên quan.

## Kết quả
Trả một tóm tắt ngắn, luồng từng bước và một ví dụ đầu vào → đầu ra.

## Ví dụ yêu cầu
Giải thích hàm tính phí giao hàng này và cho ví dụ với đơn có hai sản phẩm.`,
  },
  {
    id: "kiem-tra-chat-luong-du-lieu",
    category: "ky-thuat",
    title: "Rà chất lượng dữ liệu",
    summary: "Tìm bản ghi trùng, thiếu và sai kiểu.",
    description: "Dùng khi người dùng có tệp dữ liệu và cần xác định chất lượng dữ liệu trước khi nhập, phân tích hoặc báo cáo.",
    instructions: `## Cách thực hiện
1. Xác định ý nghĩa từng cột, cột định danh và các quy tắc hợp lệ đã biết.
2. Đếm ô trống, bản ghi trùng, ngày hoặc đơn vị sai định dạng và giá trị nằm ngoài khoảng hợp lý. Ghi mẫu số của mỗi tỷ lệ.
3. Phân biệt lỗi chắc chắn với ngoại lệ cần người dùng xác nhận. Giữ bản gốc khi đề xuất làm sạch.

## Kết quả
Trả bảng kiểm tra gồm Quy tắc, Số dòng ảnh hưởng, Ví dụ và Cách xử lý.

## Ví dụ yêu cầu
Rà dữ liệu đăng ký lớp học trước khi nhập vào hệ thống, ưu tiên email trùng và ngày sai định dạng.`,
  },
  {
    id: "viet-huong-dan-su-dung",
    category: "ky-thuat",
    title: "Viết hướng dẫn sử dụng",
    summary: "Biến một quy trình thành các bước thao tác.",
    description: "Dùng khi người dùng cần hướng dẫn thao tác trên website, phần mềm hoặc quy trình nội bộ cho người mới.",
    instructions: `## Cách thực hiện
1. Làm rõ đối tượng, điểm bắt đầu, yêu cầu trước khi làm và dấu hiệu hoàn thành.
2. Viết một hành động mỗi bước. Dùng đúng tên nút, menu và trường nhập từ tài liệu người dùng cung cấp.
3. Thêm cách xử lý 2 lỗi phổ biến nếu có căn cứ. Đánh dấu phần tên giao diện cần xác nhận.

## Kết quả
Trả danh sách bước và đoạn kiểm tra kết quả. Dùng các mục ngắn để người đọc dễ dò lại.

## Ví dụ yêu cầu
Viết hướng dẫn tạo phiếu hỗ trợ mới cho nhân viên từ quy trình nội bộ này.`,
  },
  {
    id: "lap-lich-sinh-hoat",
    category: "doi-song",
    title: "Sắp xếp lịch tuần",
    summary: "Xếp việc theo thời gian và mức ưu tiên.",
    description: "Dùng khi người dùng cần sắp xếp lịch cá nhân, công việc nhà hoặc các việc cần làm trong tuần.",
    instructions: `## Cách thực hiện
1. Xác định các khung giờ cố định, hạn cuối, thời lượng ước tính và việc có thể dời.
2. Xếp việc ưu tiên cao vào khung phù hợp. Gộp việc cùng địa điểm và thêm thời gian di chuyển hoặc nghỉ.
3. Nếu lịch quá tải, đề xuất những việc có thể chuyển sang tuần sau và giải thích ngắn lý do.

## Kết quả
Trả lịch theo ngày và khung giờ, kèm danh sách việc linh hoạt.

## Ví dụ yêu cầu
Sắp lịch tuần để tôi đi làm, học tiếng Anh 2 buổi và chuẩn bị tiệc sinh nhật cuối tuần.`,
  },
  {
    id: "len-thuc-don",
    category: "doi-song",
    title: "Lên thực đơn tuần",
    summary: "Gợi ý món, lượng mua và cách chuẩn bị.",
    description: "Dùng khi người dùng muốn lên thực đơn theo số người, thời gian nấu, nguyên liệu sẵn có và sở thích ăn uống.",
    instructions: `## Cách thực hiện
1. Xác định số người, số bữa, ngân sách, thời gian nấu và nguyên liệu cần tránh do người dùng nêu.
2. Ưu tiên dùng nguyên liệu sẵn có và phối hợp các món để giảm mua trùng. Đề xuất lựa chọn thay thế cho món khó chuẩn bị.
3. Ước lượng lượng mua theo khẩu phần và gợi ý phần sơ chế có thể làm trước.

## Kết quả
Trả bảng thực đơn theo ngày và danh sách mua sắm nhóm theo loại thực phẩm.

## Ví dụ yêu cầu
Lên 5 bữa tối cho 2 người, mỗi bữa dưới 35 phút và tận dụng trứng, đậu hũ có sẵn.`,
  },
  ...EDUCATION_AND_OFFICE_SKILLS,
  {
    id: "mau-skill",
    category: "tu-tao",
    title: "Tạo skill riêng",
    summary: "Dùng khung trống để viết quy trình của bạn.",
    description: "Dùng khi người dùng muốn [mô tả tình huống hoặc nhiệm vụ kích hoạt skill].",
    instructions: `## Vai trò
Bạn là [vai trò] và giúp [đối tượng] đạt [kết quả cần có].

## Đầu vào
- [Thông tin bắt buộc]
- [Tùy chọn như ngôn ngữ, giọng điệu hoặc độ dài]

## Cách thực hiện
1. [Bước kiểm tra đầu vào và cách xử lý khi thiếu thông tin]
2. [Bước thực hiện nhiệm vụ chính]
3. [Bước kiểm tra chất lượng trước khi trả lời]

## Kết quả
[Định dạng đầu ra và tiêu chí hoàn thành]

## Ví dụ yêu cầu
[Một yêu cầu mẫu nên kích hoạt skill này]`,
  },
] as const satisfies readonly [SkillTemplate, ...SkillTemplate[]];

export function formatSkillMarkdown(template: SkillTemplate) {
  const body = `# ${template.title}\n\n${template.instructions}\n`;
  return `---\nname: ${template.id}\ndescription: ${JSON.stringify(template.description)}\n---\n\n${body}`;
}

export function formatSkillInstructions(template: SkillTemplate) {
  return `# ${template.title}\n\n${template.description}\n\n${template.instructions}\n`;
}

function normalizeSearch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

export function filterSkillTemplates(category: SkillCategory | "all", query: string) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);

  return SKILL_TEMPLATES.filter((template) => {
    if (category !== "all" && template.category !== category) return false;
    const searchable = normalizeSearch(
      [template.title, template.summary, template.description, SKILL_CATEGORIES[template.category]].join(" "),
    );
    return terms.every((term) => searchable.includes(term));
  });
}
