export const VIDEO_SKILLS = [
  {
    id: "tao-video-veo",
    category: "video",
    title: "Tạo video với Google Veo",
    summary: "Từ ý tưởng đến cảnh quay có chuyển động và âm thanh.",
    description: "Dùng khi cần viết prompt hoặc tạo video từ văn bản bằng Google Veo trong Flow hay Gemini, có thể kèm lời thoại tiếng Việt.",
    reference: {
      label: "Cách viết prompt cho Veo",
      url: "https://deepmind.google/models/veo/prompt-guide/",
    },
    instructions: `## Cách thực hiện
1. Xác định khung hình ngang hay dọc, thời lượng và điều người xem cần thấy ở cuối cảnh. Nếu có nhiều hành động nối tiếp, tách thành các cảnh vừa với thời lượng công cụ hỗ trợ.
2. Viết một prompt độc lập cho mỗi cảnh. Nêu cỡ cảnh, chủ thể, bối cảnh, một hành động chính, hướng di chuyển của máy quay và ánh sáng. Ví dụ, thay “quay thật đẹp” bằng “máy quay hạ từ tán lá xuống giọt nước ở đầu lá”.
3. Mô tả tiếng nền và âm thanh khớp với hành động. Nếu có thoại, chỉ rõ người nói, ngôn ngữ và câu cần đọc nguyên văn. Để chữ quảng cáo cho bước dựng.
4. Nếu người dùng yêu cầu tạo clip và có công cụ phù hợp, tạo trong phạm vi được phép rồi kiểm tra chuyển động, lời thoại và khung cuối. Nếu chỉ soạn prompt, tách các cài đặt khỏi phần văn bản để dễ sao chép.

## Kết quả
Trả prompt theo thứ tự cảnh, thời lượng và tỷ lệ khung hình. Đính kèm clip nếu đã tạo được.

## Ví dụ yêu cầu
Tạo một cảnh dọc 8 giây cho quán cà phê. Máy quay tiến sát ly bạc xỉu khi sữa vừa chạm đá, có tiếng đá va vào ly và tiếng mưa ngoài hiên.`,
  },
  {
    id: "bien-anh-thanh-video",
    category: "video",
    title: "Biến ảnh thành video",
    summary: "Làm ảnh chuyển động với Runway hoặc Kling.",
    description: "Dùng khi có ảnh sản phẩm, chân dung hoặc phong cảnh và cần prompt chuyển ảnh thành video (image to video) cho Runway hoặc Kling AI.",
    reference: {
      label: "Hướng dẫn tạo video từ ảnh của Runway",
      url: "https://help.runwayml.com/hc/en-us/articles/48324313115155-Image-to-Video-Prompting-Guide",
    },
    instructions: `## Cách thực hiện
1. Xem ảnh gốc hoặc xin ảnh nếu chưa có. Chỉ ra vật thể có thể chuyển động và chi tiết phải giữ nguyên như đường viền sản phẩm, chữ trên nhãn hoặc khuôn mặt.
2. Xem ảnh là khung đầu. Tập trung prompt vào phần thay đổi theo thời gian. Nêu chuyển động của chủ thể, phản ứng của môi trường và đường đi của máy quay. Chọn chuyển động nhỏ nếu ảnh chỉ cho thấy một mặt sản phẩm.
3. Mô tả khung kết thúc. Nếu cần video lặp, chọn chuyển động có thể quay về vị trí ban đầu và so sánh hai đầu vòng lặp.
4. Khi được yêu cầu và có công cụ, tạo bản thử. Nếu nhãn méo hoặc chủ thể đổi hình, thử giữ máy cố định và chỉ cho ánh sáng hoặc hậu cảnh chuyển động.

## Kết quả
Trả prompt dùng ngay với ảnh gốc, một phương án ít chuyển động hơn và các chi tiết cần đối chiếu. Gửi kèm bản thử nếu đã tạo.

## Ví dụ yêu cầu
Từ ảnh chai nước hoa này, làm clip 5 giây. Giữ nhãn rõ, cho bóng lá lướt qua mặt bàn và ánh sáng chạy dọc nắp chai.`,
  },
  {
    id: "video-nhieu-canh-seedance",
    category: "video",
    title: "Giữ nhân vật với Seedance",
    summary: "Giữ diện mạo và đạo cụ nhất quán qua nhiều cảnh.",
    description: "Dùng khi làm phim ngắn nhiều cảnh bằng Seedance và cần giữ cùng nhân vật, trang phục hoặc sản phẩm từ ảnh, video và âm thanh tham chiếu.",
    reference: {
      label: "Cách dùng tư liệu tham chiếu với Seedance",
      url: "https://seed.bytedance.com/en/blog/official-launch-of-seedance-2-0/",
    },
    instructions: `## Cách thực hiện
1. Đặt tên ngắn cho từng tệp người dùng cung cấp và ghi đúng phần cần lấy từ mỗi tệp, chẳng hạn diện mạo từ ảnh A, nhịp bước từ clip B, nhạc nền từ tệp C. Nếu thiếu tệp, mô tả phần cần bổ sung.
2. Chốt một đoạn mô tả cố định cho mỗi nhân vật, gồm đặc điểm nhận diện, trang phục và đạo cụ. Giữ nguyên đoạn này trong các prompt liên quan trừ khi kịch bản yêu cầu thay đổi.
3. Lập bảng phân cảnh (storyboard). Ghi vị trí, hướng nhìn, tay cầm đồ vật và trạng thái cuối cảnh để nối sang đầu cảnh sau. Nêu rõ cảnh nào đổi địa điểm hoặc thời gian.
4. Viết từng prompt kèm tên tệp cần gắn. Nếu có bản dựng, đối chiếu cặp khung hình hai bên điểm cắt và khoanh vùng cảnh cần tạo lại.

## Kết quả
Trả bảng tệp tham chiếu, bảng phân cảnh theo giây và từng prompt có thể dùng riêng. Nêu cách kiểm tra các điểm nối.

## Ví dụ yêu cầu
Dùng ảnh chú mèo máy màu cam và clip đạp xe để lên 3 cảnh giao bánh. Chiếc giỏ xanh luôn nằm phía trước xe, kể cả khi đổi góc máy.`,
  },
  {
    id: "video-ugc-tiktok",
    category: "video",
    title: "Quảng cáo UGC cho TikTok",
    summary: "Viết lời nói tự nhiên và hướng dẫn quay thử sản phẩm.",
    description: "Dùng khi cần video bán hàng kiểu UGC, review hoặc affiliate cho TikTok Shop và Reels, có cảnh dùng thử và lời kêu gọi hành động.",
    reference: {
      label: "Hướng dẫn quảng cáo video của TikTok",
      url: "https://ads.tiktok.com/business/en/guides/video-advertising-guide",
    },
    instructions: `## Cách thực hiện
1. Xác định khách hàng, một bất tiện cụ thể, tính năng có thể quay để chứng minh và hành động mong muốn. Chỉ dùng giá, ưu đãi và trải nghiệm thực tế đã được cung cấp.
2. Viết hai cách mở đầu để thử trên cùng một thân bài. Một bản cho thấy kết quả ngay, bản kia bắt đầu bằng tình huống quen thuộc. Ghi cả hình ảnh đầu tiên và câu nói.
3. Dàn cảnh dọc 9:16 theo nhịp mở đầu, dùng thử, thấy kết quả, hành động tiếp theo. Ghép từng lời giới thiệu với thao tác nhìn thấy được. Khi thiếu trải nghiệm thật, dùng lời hướng dẫn thay cho lời chứng thực.
4. Đọc thử lời thoại theo thời lượng, chừa khoảng lặng cho cảnh minh họa và giữ chữ quan trọng tránh mép phải, đáy màn hình. Nếu dùng AI để dựng, thêm prompt ngắn cho từng cảnh.

## Kết quả
Trả hai mở đầu A/B, một bảng theo giây gồm hành động, lời nói, chữ trên màn hình và danh sách cảnh cận cần quay.

## Ví dụ yêu cầu
Làm video TikTok Shop 25 giây cho túi đựng dây sạc có ba ngăn. Chỉ quay tay và mặt bàn, kết thúc bằng cảnh lấy đúng dây trong một lần mở túi.`,
  },
  {
    id: "video-avatar-heygen",
    category: "video",
    title: "Người dẫn ảo HeyGen",
    summary: "Soạn lời dẫn, điểm ngắt và cảnh minh họa cho avatar.",
    description: "Dùng khi cần tạo video thuyết minh bằng avatar AI trên HeyGen, đồng bộ lời thoại với slide, hình sản phẩm hoặc thao tác trên màn hình.",
    reference: {
      label: "Cách soạn lời thoại trong HeyGen AI Studio",
      url: "https://help.heygen.com/en/articles/11381771-how-to-write-scripts-in-the-ai-studio",
    },
    instructions: `## Cách thực hiện
1. Xác định người nghe, cách xưng hô, ngôn ngữ và thời lượng. Dùng avatar có sẵn hoặc hình ảnh và giọng nói mà người dùng được phép sử dụng.
2. Chia lời dẫn thành từng cảnh, mỗi cảnh truyền đạt một ý. Viết số, đơn vị và từ viết tắt theo cách cần đọc. Giữ cách viết gốc trên slide và ghi chú riêng cách phát âm tên thương hiệu.
3. Tách lời đọc khỏi chỉ dẫn dựng để avatar không đọc cả ghi chú. Đặt điểm nghỉ sau ý chính, chuyển sang hình minh họa khi cần xem chi tiết rồi mới đưa người dẫn trở lại.
4. Nghe bản đọc thử nếu có. Rút gọn câu dài trước khi tăng tốc giọng, rồi căn thời điểm xuất hiện của hình theo từ khóa được nói.

## Kết quả
Trả từng đoạn lời đọc sạch để dán vào HeyGen. Kèm bảng riêng ghi hình nền, vị trí avatar, điểm nghỉ và cách phát âm cần thử.

## Ví dụ yêu cầu
Soạn lời cho người dẫn ảo giới thiệu lớp Excel trong 40 giây. Khi nhắc đến bộ lọc, chuyển toàn màn hình sang bảng tính mẫu.`,
  },
  {
    id: "video-khong-lo-mat",
    category: "video",
    title: "Video không lộ mặt",
    summary: "Kể chuyện bằng lời bình, đồ họa và cảnh minh họa.",
    description: "Dùng khi làm video giải thích không lộ mặt (faceless) cho YouTube, TikTok hoặc Reels từ một chủ đề, bài viết hay tài liệu.",
    reference: {
      label: "Skill Faceless Explainer của HyperFrames",
      url: "https://www.skills.sh/heygen-com/hyperframes/faceless-explainer",
    },
    instructions: `## Cách thực hiện
1. Chọn một câu hỏi mà người xem sẽ trả lời được sau video. Rút các ý chính từ tài liệu, giữ nguồn của từng số liệu và đánh dấu chỗ cần xác minh.
2. Mở bằng hiện tượng dễ quan sát. Dẫn người xem qua từng bước giải thích và quay lại câu hỏi mở đầu ở đoạn kết. Viết lời bình sao cho có thể nghe hiểu khi tắt hình.
3. Với mỗi ý, chọn hình ảnh giải thích được ý đó như quay màn hình, sơ đồ chuyển động hoặc cảnh cận tay thao tác. Tách tư liệu có sẵn khỏi cảnh cần tạo và viết prompt cho cảnh còn thiếu.
4. Căn thời lượng theo bản thu nếu có. Khi mới có văn bản, đánh dấu thời gian dự kiến. Giảm chữ trên hình khi đã có lời bình và phụ đề.

## Kết quả
Trả lời bình liền mạch để thu âm, bảng dựng theo thời gian và prompt cho từng cảnh cần tạo thêm.

## Ví dụ yêu cầu
Từ bài viết tôi gửi, làm video YouTube không lộ mặt dài 60 giây giải thích vì sao kính mắt bị mờ khi bước ra khỏi phòng lạnh.`,
  },
  {
    id: "cat-video-thanh-shorts",
    category: "video",
    title: "Cắt video dài thành Shorts",
    summary: "Chọn đoạn hay và căn khung dọc cho Shorts, Reels.",
    description: "Dùng khi muốn cắt podcast, livestream hoặc bài giảng thành clip ngắn cho YouTube Shorts, TikTok và Instagram Reels từ video hay bản chép lời.",
    reference: {
      label: "Skill Talking Head Recut của HyperFrames",
      url: "https://www.skills.sh/heygen-com/hyperframes/talking-head-recut",
    },
    instructions: `## Cách thực hiện
1. Đọc bản chép lời hoặc xem video. Nếu không truy cập được nguồn, xin tệp hoặc bản chép lời. Khi thiếu mốc thời gian, dùng chính câu mở và câu kết để đánh dấu điểm cắt.
2. Chọn các đoạn có thể hiểu độc lập, mỗi đoạn giải quyết một câu hỏi. Giữ lại điều kiện hoặc ngoại lệ làm thay đổi ý người nói. Tránh bắt đầu giữa câu và kết trước phần trả lời.
3. Ghi riêng thời gian trên video gốc và thời lượng clip sau cắt. Khi chuyển sang 9:16, giữ người nói trong khung và chuyển sang toàn cảnh minh họa nếu việc cắt dọc làm mất nội dung.
4. Nếu có công cụ dựng và được yêu cầu xuất clip, tạo tệp mới, xem lại hai đầu đoạn cắt và kiểm tra tiếng khớp hình. Giữ nguyên tệp gốc.

## Kết quả
Xếp các đoạn theo mức phù hợp, kèm tiêu đề, điểm vào và ra, câu mở, gợi ý cắt khung và phụ đề nổi bật. Đính kèm các clip đã xuất nếu có.

## Ví dụ yêu cầu
Chọn 3 đoạn dài 20–40 giây từ podcast này để làm Shorts. Ưu tiên câu trả lời có ví dụ cụ thể và ghi mốc trên bản gốc.`,
  },
  {
    id: "video-tu-slide",
    category: "video",
    title: "Chuyển slide thành video",
    summary: "Căn lời giảng và hiệu ứng theo từng trang trình chiếu.",
    description: "Dùng khi chuyển slide PowerPoint, PDF hoặc bộ ảnh bài giảng thành video thuyết trình có lời đọc và chuyển cảnh.",
    reference: {
      label: "Skill Slideshow của HyperFrames",
      url: "https://www.skills.sh/heygen-com/hyperframes/slideshow",
    },
    instructions: `## Cách thực hiện
1. Đọc lần lượt từng trang, kể cả ghi chú thuyết trình nếu có. Ghi số trang gốc cạnh mỗi cảnh để dễ đối chiếu. Đề nghị cung cấp trang không đọc được.
2. Xác định một ý cần nhớ trên mỗi trang. Chia bảng hoặc sơ đồ dày thành nhiều lượt phóng gần, giữ tiêu đề, đơn vị và chú thích cần để hiểu số liệu.
3. Soạn lời giảng bổ sung ví dụ thay vì đọc lại toàn bộ slide. Gắn lần hiện hình hoặc tô sáng với đúng cụm từ được đọc. Chừa thời gian quan sát trước khi đổi trang.
4. Khớp lịch chuyển trang với bản thu hoặc ghi rõ thời lượng ước tính. Kiểm tra tổng thời gian, bao gồm phần nghỉ và phần chồng hình khi chuyển cảnh.

## Kết quả
Trả bảng gồm trang gốc, thời điểm, lời đọc, vùng cần làm nổi bật và hiệu ứng. Tách lời đọc thành bản thu âm liền mạch. Nếu được yêu cầu và có công cụ dựng, xuất thêm video.

## Ví dụ yêu cầu
Chuyển 6 slide về vòng tuần hoàn của nước thành bài giảng 90 giây cho lớp 4. Cho từng mũi tên hiện đúng lúc nhắc đến quá trình tương ứng.`,
  },
  {
    id: "dung-video-theo-nhac",
    category: "video",
    title: "Dựng video theo nhạc",
    summary: "Đặt điểm cắt và chuyển động khớp với phách nhạc.",
    description: "Dùng khi cần dựng MV, montage du lịch hoặc clip sản phẩm theo nhịp của một bài nhạc hay đoạn âm thanh có sẵn.",
    reference: {
      label: "Skill Music to Video của HyperFrames",
      url: "https://www.skills.sh/heygen-com/hyperframes/music-to-video",
    },
    instructions: `## Cách thực hiện
1. Xác định đoạn nhạc, thời lượng, tư liệu được phép dùng và khoảnh khắc muốn nhấn mạnh. Nghe bản nhạc để đánh dấu phách mạnh, đoạn chuyển và cao trào nếu có thể.
2. Khi chỉ biết BPM và nhịp đều, ước tính khoảng cách giữa hai phách bằng 60 chia cho BPM, tính từ phách đầu đã xác định. Nếu chưa có mốc đầu, lập kế hoạch theo số phách và ghi rõ cần căn lại với âm thanh.
3. Chọn một hình ảnh chủ đạo cho mỗi đoạn nhạc. Để hành động chính như cú nhảy hoặc khoảnh khắc mở hộp chạm đúng phách mạnh, tính lùi phần chuẩn bị của động tác.
4. Xen cảnh dài với cụm cảnh ngắn để thay đổi nhịp. Nếu làm clip lặp, kiểm tra cả điểm nối hình và âm khi phát lại từ đầu.

## Kết quả
Trả bảng dựng theo mốc nhạc hoặc số phách, cảnh nguồn, điểm cắt, chuyển động và hiệu ứng âm thanh. Khi có đủ tệp và công cụ, dựng bản xem thử theo yêu cầu.

## Ví dụ yêu cầu
Dựng đoạn du lịch 16 giây từ 8 clip của tôi. Nhạc đều 120 BPM, phách đầu ở giây 0. Cho cảnh mặt trời ló khỏi núi rơi đúng giây thứ 8.`,
  },
  {
    id: "tao-phu-de-srt",
    category: "video",
    title: "Tạo phụ đề SRT",
    summary: "Căn thời gian và dịch phụ đề cho video.",
    description: "Dùng khi cần tạo, sửa hoặc dịch phụ đề SRT tiếng Việt hay song ngữ từ video, âm thanh hoặc bản chép lời có mốc thời gian.",
    reference: {
      label: "Định dạng phụ đề được YouTube hỗ trợ",
      url: "https://support.google.com/youtube/answer/2734698?hl=vi",
    },
    instructions: `## Cách thực hiện
1. Đọc tệp phụ đề hoặc lấy lời nói kèm mốc thời gian từ âm thanh nếu công cụ hỗ trợ. Nếu chỉ có văn bản, chia lời thành cụm dễ đọc và xin bản có thời gian để căn chính xác.
2. Ngắt dòng theo cụm nghĩa, giữ tên riêng và số liệu. Với phụ đề song ngữ, đặt bản gốc và bản dịch cùng một mốc, mỗi ngôn ngữ một dòng. Chia nhỏ đoạn quá dài tại khoảng nghỉ thực tế.
3. Đánh số từ 1. Mỗi khối gồm số thứ tự, dòng thời gian theo mẫu 00:00:01,200 --> 00:00:03,500 và lời thoại. Chừa một dòng trống giữa các khối.
4. Kiểm tra thời điểm bắt đầu nhỏ hơn thời điểm kết thúc, các khối theo thứ tự, không chồng lấn và nằm trong thời lượng nguồn. Đối chiếu đầu, giữa và cuối video để phát hiện lệch dần.

## Kết quả
Khi có mốc thời gian, trả tệp .srt mã hóa UTF-8 hoặc một khối văn bản SRT để lưu. Ghi chú những chỗ nghe chưa rõ ở ngoài phụ đề.

## Ví dụ yêu cầu
Dịch tệp SRT tiếng Anh này sang phụ đề song ngữ Anh – Việt. Giữ mốc gốc và thống nhất cách dịch tên tính năng trong suốt video.`,
  },
  {
    id: "dung-video-hyperframes",
    category: "video",
    title: "Dựng video với HyperFrames",
    summary: "Tạo đồ họa chuyển động bằng HTML và GSAP.",
    description: "Dùng khi cần viết mã HyperFrames để biến nội dung, ảnh hoặc giao diện website thành video giới thiệu sản phẩm có chữ động và chuyển cảnh.",
    reference: {
      label: "Hướng dẫn dựng video GSAP với HyperFrames",
      url: "https://hyperframes.studio/tools/gsap-to-video",
    },
    instructions: `## Cách thực hiện
1. Kiểm tra cấu trúc dự án và phiên bản HyperFrames nếu có. Chốt kích thước, thời lượng, nội dung chính và danh sách tệp hình, phông chữ, âm thanh.
2. Lập lịch từng cảnh theo giây. Dựng bố cục HTML/CSS đúng kích thước video, khai báo data-composition-id và data-duration hữu hạn trên phần tử gốc. Căn thời điểm xuất hiện và thời lượng từng lớp theo lịch.
3. Tạo timeline GSAP ở trạng thái tạm dừng và đăng ký vào window.__timelines theo đúng ID của composition. Cho chuyển động phụ thuộc vào vị trí trên timeline để tua đến cùng một mốc luôn được cùng một hình.
4. Khi có môi trường chạy, kiểm tra bằng hyperframes lint và xem thử bằng hyperframes preview. Soát chữ tiếng Việt, tệp thiếu và điểm giao cảnh trước khi dùng hyperframes render để xuất bản dựng theo yêu cầu.

## Kết quả
Trả mã HTML chạy được trong dự án, danh sách tài nguyên và lệnh xem thử, xuất MP4. Nêu bước đã kiểm tra và gửi tệp nếu đã xuất thành công.

## Ví dụ yêu cầu
Dùng HyperFrames dựng video ngang 15 giây từ 3 ảnh giao diện tôi gửi. Phóng gần ô tìm kiếm, làm nổi bật kết quả rồi kết bằng logo.`,
  },
  {
    id: "dung-video-remotion",
    category: "video",
    title: "Tạo video bằng Remotion",
    summary: "Dùng React để dựng video từ dữ liệu thay đổi.",
    description: "Dùng khi cần mã React và TypeScript cho Remotion để tạo video từ dữ liệu, biểu đồ động hoặc nhiều phiên bản dùng chung một mẫu.",
    reference: {
      label: "Nguyên lý dựng video của Remotion",
      url: "https://www.remotion.dev/docs/idea",
    },
    instructions: `## Cách thực hiện
1. Xác định kích thước, tốc độ khung hình (fps), thời lượng và dữ liệu có thể thay đổi. Kiểm tra cấu trúc dự án hiện có. Tách nội dung, màu và đường dẫn tài nguyên thành props có kiểu dữ liệu rõ ràng.
2. Đăng ký Composition và chia cảnh bằng Sequence. Quy đổi từng mốc giây sang số khung hình nguyên theo fps rồi lấy hiệu hai mốc liên tiếp để tính độ dài cảnh, tránh cộng dồn sai số.
3. Dùng useCurrentFrame và useVideoConfig để điều khiển chuyển động theo khung hình. Lưu ý khung hình bên trong Sequence tính từ đầu cảnh. Dùng interpolate có giới hạn hoặc spring cho hiệu ứng.
4. Thử với nhãn dài, số 0 và dữ liệu mẫu. Kiểm tra khung đầu, các điểm chuyển và khung cuối ở vị trí durationInFrames trừ 1. Khi môi trường cho phép, chạy thử và xuất video theo yêu cầu.

## Kết quả
Trả mã TSX, props mẫu, cách đăng ký và lệnh xem thử, xuất video theo dự án. Phân biệt mã đã viết với tệp đã dựng thành công.

## Ví dụ yêu cầu
Tạo video biểu đồ cột dọc 12 giây ở 30 fps bằng Remotion. Nhận tên và số đơn của 4 cửa hàng từ JSON để thay dữ liệu mỗi tháng.`,
  },
] as const;
