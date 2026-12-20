export interface KnowledgeEntry {
  id: string;
  group: 'Hoa Ấn' | 'Thủ Ấn' | 'Diện Ấn';
  title: string;
  subtitle: string;
  scientificObservation: string;
  culturalInterpretation: string;
  keywords: string[];
}

export const KNOWLEDGE_LIBRARY: KnowledgeEntry[] = [
  {
    id: 'ha-van-cung',
    group: 'Hoa Ấn',
    title: 'Vân Cung (Vòm cung)',
    subtitle: 'Nhóm vân không tâm, không giao điểm',
    scientificObservation:
      'Các đường vân da chảy liên tục từ một bên đầu ngón tay sang bên đối diện, uốn cong nhẹ như hình mái vòm ở giữa, không tạo vòng khép kín và thường không có giao điểm (delta).',
    culturalInterpretation:
      'Trong diễn giải văn hóa sinh trắc học truyền thống, nhóm vân cung thường gắn với biểu tượng của sự vững chãi, nguyên tắc, ưa trình tự rõ ràng và tích lũy từng bước chắc chắn.',
    keywords: ['vân cung', 'vòm', 'không tâm', 'arch', 'ổn định'],
  },
  {
    id: 'ha-van-moc',
    group: 'Hoa Ấn',
    title: 'Vân Móc (Nước)',
    subtitle: 'Nhóm vân phổ biến nhất với một tâm và một giao điểm',
    scientificObservation:
      'Đường vân đi vào từ một phía đầu ngón, vòng cong quanh một điểm tâm rồi quay ngược lại phía đã xuất phát, hình thành đúng một giao điểm (delta) ở cạnh đối xứng.',
    culturalInterpretation:
      'Văn hóa Á Đông ví vân móc như dòng nước uyển chuyển, biểu trưng cho khả năng thích nghi, giao tiếp hài hòa, tinh thần đồng cảm và học hỏi qua môi trường xung quanh.',
    keywords: ['vân móc', 'vân nước', 'loop', 'một tâm', 'thích nghi'],
  },
  {
    id: 'ha-van-xoay',
    group: 'Hoa Ấn',
    title: 'Vân Xoáy (Hoa tay / Đại bàng)',
    subtitle: 'Nhóm vân khép kín đồng tâm hoặc xoắn ốc',
    scientificObservation:
      'Các đường vân uốn thành vòng tròn đồng tâm, hình bầu dục hoặc xoắn ốc quanh ít nhất một điểm tâm trung tâm, kèm theo tối thiểu hai giao điểm (delta) ở hai bên.',
    culturalInterpretation:
      'Trong dân gian Việt Nam thường gọi là "hoa tay", gắn với hình tượng của sự chủ động, tập trung vào mục tiêu, tư duy độc lập và khát vọng tự chủ cao.',
    keywords: ['vân xoáy', 'hoa tay', 'whorl', 'hai giao điểm', 'độc lập'],
  },
  {
    id: 'ta-sinh-dao',
    group: 'Thủ Ấn',
    title: 'Đường Sinh Đạo',
    subtitle: 'Đường cong ôm quanh Gò Kim Tinh',
    scientificObservation:
      'Là nếp gấp giải phẫu chính xuất phát giữa ngón trỏ và ngón cái, uốn cong xuống phía cổ tay bao quanh gốc ngón cái (ô mô cái). Hình thành từ cử động gập duỗi tự nhiên của bàn tay.',
    culturalInterpretation:
      'Trong Thủ Ấn cổ truyền, Sinh đạo không đo tuổi thọ mà tượng trưng cho sinh lực, sức bền thể chất, khả năng hồi phục và nhịp sống tổng quát qua từng chặng đường.',
    keywords: ['sinh đạo', 'chỉ tay', 'gò kim tinh', 'sinh lực', 'nếp gấp'],
  },
  {
    id: 'ta-tri-dao',
    group: 'Thủ Ấn',
    title: 'Đường Trí Đạo & Đường Tâm Đạo',
    subtitle: 'Hai đường ngang trung tâm lòng bàn tay',
    scientificObservation:
      'Trí đạo chạy ngang qua giữa lòng bàn tay hướng về phía gò Thái Âm; Tâm đạo nằm phía trên, chạy từ rìa ngoài dưới ngón út hướng vào khoảng giữa ngón trỏ và ngón giữa.',
    culturalInterpretation:
      'Trí đạo phản ánh phong cách tư duy, cách giải quyết vấn đề và sự tập trung; Tâm đạo biểu trưng cho đời sống tình cảm, cách bày tỏ cảm xúc và sự gắn kết với người thân.',
    keywords: ['trí đạo', 'tâm đạo', 'định mệnh', 'tư duy', 'tình cảm'],
  },
  {
    id: 'ta-that-go',
    group: 'Thủ Ấn',
    title: 'Hệ thống Thất Gò trong lòng bàn tay',
    subtitle: 'Bảy vùng cơ nổi dưới gốc các ngón và rìa tay',
    scientificObservation:
      'Bảy vùng đệm mô mềm và cơ bàn tay nằm dưới bốn ngón dài (Mộc, Thổ, Thái Dương, Thủy Tinh), vùng gốc ngón cái (Kim Tinh), cạnh ngoài dưới (Thái Âm) và vùng trung tâm/rìa (Hỏa Tinh).',
    culturalInterpretation:
      'Độ đầy đặn, săn chắc và cân đối giữa Thất Gò trong văn hóa Thủ Ấn dùng để tham chiếu xu hướng khí chất: năng lượng hành động, thẩm mỹ, khả năng giao tiếp hay chiều sâu nội tâm.',
    keywords: ['thất gò', 'gò mộc tinh', 'gò kim tinh', 'gò thái âm', 'gò thủy tinh'],
  },
  {
    id: 'da-tam-dinh',
    group: 'Diện Ấn',
    title: 'Phép chia Tam Đình trên khuôn mặt',
    subtitle: 'Thượng đình · Trung đình · Hạ đình',
    scientificObservation:
      'Phép đo tỷ lệ chiều dọc khuôn mặt chính diện thành ba khoảng: từ chân tóc trán đến ấn đường (Thượng đình), từ ấn đường đến đầu mũi (Trung đình), và từ nhân trung đến hết cằm (Hạ đình).',
    culturalInterpretation:
      'Nhân tướng học Á Đông đối chiếu sự cân đối của Tam Đình để luận bàn nhịp phát triển qua ba giai đoạn Tiền vận, Trung vận và Hậu vận, đề cao sự hài hòa thay vì thiên lệch.',
    keywords: ['tam đình', 'thượng đình', 'trung đình', 'hạ đình', 'tỷ lệ mặt'],
  },
  {
    id: 'da-ngu-quan',
    group: 'Diện Ấn',
    title: 'Ngũ Quan (Tai, Mày, Mắt, Mũi, Miệng)',
    subtitle: 'Năm bộ vị trọng yếu của Diện Ấn',
    scientificObservation:
      'Quan sát hình thái, độ cân xứng hai bên và vị trí tương quan của vành tai, cung mày, đôi mắt, sống và đầu mũi cùng khuôn miệng ở trạng thái thư giãn tự nhiên.',
    culturalInterpretation:
      'Ngũ Quan trong thư tịch cổ tượng trưng cho năm cửa ngõ tiếp nhận và biểu lộ thần khí: Tai gắn với lắng nghe, Mày-Mắt gắn với thần thái, Mũi gắn với bản lĩnh và Miệng gắn với giao tế.',
    keywords: ['ngũ quan', 'tai', 'mày', 'mắt', 'mũi', 'miệng'],
  },
];
