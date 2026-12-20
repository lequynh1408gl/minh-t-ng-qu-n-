import { useState } from 'react';

type DiagramDomain = 'hoa-an' | 'thu-an' | 'dien-an';

interface ZoneInfo {
  id: string;
  label: string;
  observation: string;
  culturalMeaning: string;
}

const HOA_AN_ZONES: ZoneInfo[] = [
  {
    id: 'tam-van',
    label: 'Điểm Tâm (Core)',
    observation: 'Vùng trung tâm nơi các đường vân uốn cong gấp khúc hoặc cuộn tròn tạo thành tâm điểm.',
    culturalMeaning: 'Tượng trưng cho trục ý chí và điểm tập trung năng lượng cá nhân trong sinh trắc học.',
  },
  {
    id: 'giao-diem',
    label: 'Giao điểm (Delta)',
    observation: 'Điểm ngã ba nơi ba luồng đường vân hội tụ tạo hình tam giác nhỏ ở rìa vùng vân.',
    culturalMeaning: 'Số lượng giao điểm giúp phân biệt vân Cung (0), vân Móc (1) và vân Xoáy (từ 2 trở lên).',
  },
  {
    id: 'duong-van',
    label: 'Dòng vân ngoại vi',
    observation: 'Các dải vân da chạy bao bọc bên ngoài vùng tâm và giao điểm, giữ khoảng cách đều đặn.',
    culturalMeaning: 'Thể hiện độ ổn định nhịp điệu và khả năng thích ứng với môi trường xung quanh.',
  },
];

const THU_AN_ZONES: ZoneInfo[] = [
  {
    id: 'sinh-dao',
    label: 'Đường Sinh Đạo',
    observation: 'Nếp gấp cong chạy từ kẽ ngón trỏ và ngón cái vòng xuống cổ tay, ôm lấy Gò Kim Tinh.',
    culturalMeaning: 'Biểu trưng cho sức bền thể chất, nghị lực sinh tồn và nhịp sinh hoạt tổng quát.',
  },
  {
    id: 'tri-dao',
    label: 'Đường Trí Đạo',
    observation: 'Nếp gấp ngang giữa lòng bàn tay, xuất phát gần đầu Sinh đạo và hướng về cạnh ngoài bàn tay.',
    culturalMeaning: 'Gắn với lối tư duy logic hay trực giác, sự tập trung và cách xử lý thông tin.',
  },
  {
    id: 'tam-dao',
    label: 'Đường Tâm Đạo',
    observation: 'Nếp gấp nằm cao nhất gần gốc bốn ngón dài, chạy từ rìa ngoài dưới ngón út vào trong.',
    culturalMeaning: 'Phản ánh đời sống tình cảm, cách thể hiện sự quan tâm và sự chân thành trong quan hệ.',
  },
  {
    id: 'dinh-menh',
    label: 'Đường Định Mệnh',
    observation: 'Đường trục dọc từ vùng cổ tay hướng lên phía gốc ngón giữa (có thể liền mạch hoặc đứt đoạn).',
    culturalMeaning: 'Tham chiếu sự kiên định mục tiêu, ý thức trách nhiệm và định hướng nghề nghiệp.',
  },
  {
    id: 'that-go',
    label: 'Vùng Thất Gò',
    observation: 'Các vùng đệm cơ mềm dưới gốc các ngón tay và hai bên lòng bàn tay.',
    culturalMeaning: 'Đại diện cho bảy sắc thái khí chất: lý tưởng, kiên nhẫn, nghệ thuật, giao tế, tình cảm, trí tưởng tượng và nghị lực.',
  },
];

const DIEN_AN_ZONES: ZoneInfo[] = [
  {
    id: 'thuong-dinh',
    label: 'Thượng Đình (Trán & Chân tóc đến Ấn đường)',
    observation: 'Chiếm 1/3 chiều cao khuôn mặt chính diện, phản ánh độ rộng, độ cao và độ phẳng của vầng trán.',
    culturalMeaning: 'Theo nhân tướng học cổ truyền, Thượng đình gắn với giai đoạn Tiền vận, nền tảng học vấn và khả năng hoạch định.',
  },
  {
    id: 'trung-dinh',
    label: 'Trung Đình (Ấn đường đến Đầu mũi)',
    observation: 'Chiếm 1/3 giữa khuôn mặt, bao gồm cung Mày, đôi Mắt, gò má và sống Mũi.',
    culturalMeaning: 'Gắn với giai đoạn Trung vận (khoảng 31–50 tuổi), thể hiện ý chí, bản lĩnh hành động và khả năng gánh vác.',
  },
  {
    id: 'ha-dinh',
    label: 'Hạ Đình (Nhân trung đến hết Cằm)',
    observation: 'Chiếm 1/3 dưới khuôn mặt, gồm Nhân trung, khuôn Miệng, xương hàm và Cằm.',
    culturalMeaning: 'Gắn với giai đoạn Hậu vận, sự bền bỉ về sau, cách giữ gìn hòa khí và phúc trạch gia đạo.',
  },
  {
    id: 'ngu-quan',
    label: 'Ngũ Quan (Tai · Mày · Mắt · Mũi · Miệng)',
    observation: 'Năm cơ quan cảm giác và biểu cảm chính trên gương mặt, xét về độ hài hòa và cân xứng hai bên.',
    culturalMeaning: 'Biểu lộ thần thái, sự điềm tĩnh trong giao tiếp và cách đón nhận cơ hội trong đời sống.',
  },
];

export function InteractiveDiagrams() {
  const [domain, setDomain] = useState<DiagramDomain>('hoa-an');
  const [selectedId, setSelectedId] = useState<string>('tam-van');

  const zones =
    domain === 'hoa-an'
      ? HOA_AN_ZONES
      : domain === 'thu-an'
      ? THU_AN_ZONES
      : DIEN_AN_ZONES;

  const activeZone = zones.find((z) => z.id === selectedId) ?? zones[0];

  const handleDomainChange = (next: DiagramDomain) => {
    setDomain(next);
    if (next === 'hoa-an') setSelectedId('tam-van');
    if (next === 'thu-an') setSelectedId('sinh-dao');
    if (next === 'dien-an') setSelectedId('thuong-dinh');
  };

  return (
    <section className="bg-[#FFFFFF] border border-[#D9CBB8] rounded-xl p-5 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D9CBB8]">
        <div>
          <p className="text-xs tracking-widest uppercase text-[#B58A4B] font-medium">
            Sơ đồ giải phẫu & cấu trúc tương tác
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#30251F] mt-1">
            Khám phá từng điểm mốc trên Hoa Ấn, Thủ Ấn và Diện Ấn
          </h2>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#F3EEE5] border border-[#D9CBB8] rounded-lg self-start">
          {(
            [
              { id: 'hoa-an', label: 'Vân tay' },
              { id: 'thu-an', label: 'Lòng bàn tay' },
              { id: 'dien-an', label: 'Khuôn mặt' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleDomainChange(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                domain === tab.id
                  ? 'bg-[#30251F] text-[#F3EEE5]'
                  : 'text-[#49372C] hover:text-[#30251F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
        {/* Sơ đồ SVG tương tác */}
        <div className="lg:col-span-6 flex items-center justify-center bg-[#F3EEE5]/70 border border-[#D9CBB8] rounded-xl p-6 min-h-[340px]">
          {domain === 'hoa-an' && (
            <svg viewBox="0 0 260 280" className="w-60 h-64 select-none" aria-label="Sơ đồ vân tay tương tác">
              <rect x="20" y="16" width="220" height="248" rx="110" fill="#FFFFFF" stroke="#D9CBB8" strokeWidth="1.5" />
              {/* Đường vân ngoại vi */}
              <g
                onClick={() => setSelectedId('duong-van')}
                className="cursor-pointer transition-opacity hover:opacity-80"
              >
                {[88, 74, 60, 46].map((r, i) => (
                  <ellipse
                    key={i}
                    cx="130"
                    cy="140"
                    rx={r * 0.92}
                    ry={r * 1.15}
                    fill="none"
                    stroke={selectedId === 'duong-van' ? '#155B52' : '#49372C'}
                    strokeWidth={selectedId === 'duong-van' ? '2.4' : '1.4'}
                    strokeDasharray={i % 2 === 0 ? 'none' : '8 4'}
                  />
                ))}
              </g>
              {/* Vùng tâm */}
              <g
                onClick={() => setSelectedId('tam-van')}
                className="cursor-pointer"
              >
                <circle
                  cx="130"
                  cy="140"
                  r="30"
                  fill={selectedId === 'tam-van' ? '#B58A4B22' : 'transparent'}
                  stroke={selectedId === 'tam-van' ? '#B58A4B' : '#49372C'}
                  strokeWidth="2"
                />
                <circle cx="130" cy="140" r="14" fill="none" stroke="#B58A4B" strokeWidth="1.8" />
                <circle cx="130" cy="140" r="5" fill="#155B52" />
                <text x="130" y="98" textAnchor="middle" className="text-[11px] fill-[#30251F] font-semibold">
                  Tâm vân
                </text>
              </g>
              {/* Hai giao điểm Delta */}
              <g
                onClick={() => setSelectedId('giao-diem')}
                className="cursor-pointer"
              >
                <polygon
                  points="68,205 56,223 80,223"
                  fill={selectedId === 'giao-diem' ? '#155B52' : '#B58A4B'}
                />
                <polygon
                  points="192,205 180,223 204,223"
                  fill={selectedId === 'giao-diem' ? '#155B52' : '#B58A4B'}
                />
                <text x="68" y="240" textAnchor="middle" className="text-[10px] fill-[#49372C] font-medium">
                  Giao điểm 1
                </text>
                <text x="192" y="240" textAnchor="middle" className="text-[10px] fill-[#49372C] font-medium">
                  Giao điểm 2
                </text>
              </g>
            </svg>
          )}

          {domain === 'thu-an' && (
            <svg viewBox="0 0 280 320" className="w-64 h-72 select-none" aria-label="Sơ đồ lòng bàn tay tương tác">
              {/* Phác họa bàn tay thanh nhã */}
              <path
                d="M95,290 L88,225 C68,205 45,172 34,152 C27,139 40,127 52,137 L78,162 L76,82 C76,68 95,68 96,82 L100,136 L108,52 C109,37 130,37 130,52 L132,132 L144,44 C145,29 166,29 166,45 L164,134 L179,66 C181,52 201,55 199,70 L187,148 L208,108 C215,96 231,105 224,119 L198,195 L186,290 Z"
                fill="#FFFFFF"
                stroke="#D9CBB8"
                strokeWidth="2"
              />
              {/* Thất Gò */}
              <g onClick={() => setSelectedId('that-go')} className="cursor-pointer">
                <ellipse
                  cx="96"
                  cy="228"
                  rx="24"
                  ry="32"
                  fill={selectedId === 'that-go' ? '#B58A4B33' : '#F3EEE5'}
                  stroke="#D9CBB8"
                />
                <ellipse
                  cx="176"
                  cy="236"
                  rx="18"
                  ry="28"
                  fill={selectedId === 'that-go' ? '#B58A4B33' : '#F3EEE5'}
                  stroke="#D9CBB8"
                />
              </g>
              {/* Sinh đạo */}
              <path
                d="M92,165 C124,185 130,225 118,272"
                fill="none"
                stroke={selectedId === 'sinh-dao' ? '#155B52' : '#B58A4B'}
                strokeWidth={selectedId === 'sinh-dao' ? '4.5' : '3'}
                strokeLinecap="round"
                onClick={() => setSelectedId('sinh-dao')}
                className="cursor-pointer"
              />
              {/* Trí đạo */}
              <path
                d="M93,164 C132,170 162,186 188,205"
                fill="none"
                stroke={selectedId === 'tri-dao' ? '#155B52' : '#49372C'}
                strokeWidth={selectedId === 'tri-dao' ? '4.5' : '3'}
                strokeLinecap="round"
                onClick={() => setSelectedId('tri-dao')}
                className="cursor-pointer"
              />
              {/* Tâm đạo */}
              <path
                d="M196,154 C166,152 135,146 105,134"
                fill="none"
                stroke={selectedId === 'tam-dao' ? '#155B52' : '#8A4F3D'}
                strokeWidth={selectedId === 'tam-dao' ? '4.5' : '3'}
                strokeLinecap="round"
                onClick={() => setSelectedId('tam-dao')}
                className="cursor-pointer"
              />
              {/* Định mệnh */}
              <path
                d="M144,274 C143,230 144,184 147,140"
                fill="none"
                stroke={selectedId === 'dinh-menh' ? '#155B52' : '#7A6B60'}
                strokeWidth={selectedId === 'dinh-menh' ? '4' : '2.2'}
                strokeDasharray="6 4"
                strokeLinecap="round"
                onClick={() => setSelectedId('dinh-menh')}
                className="cursor-pointer"
              />
              <text x="86" y="255" className="text-[10px] fill-[#30251F] font-medium pointer-events-none">
                Sinh đạo
              </text>
              <text x="160" y="198" className="text-[10px] fill-[#30251F] font-medium pointer-events-none">
                Trí đạo
              </text>
              <text x="155" y="142" className="text-[10px] fill-[#30251F] font-medium pointer-events-none">
                Tâm đạo
              </text>
            </svg>
          )}

          {domain === 'dien-an' && (
            <svg viewBox="0 0 260 310" className="w-60 h-72 select-none" aria-label="Sơ đồ Tam Đình Ngũ Quan tương tác">
              {/* Khuôn mặt oval */}
              <path
                d="M130,32 C178,32 204,72 204,132 C204,205 174,268 130,276 C86,268 56,205 56,132 C56,72 82,32 130,32 Z"
                fill="#FFFFFF"
                stroke="#49372C"
                strokeWidth="2"
              />
              {/* Tai trái phải */}
              <ellipse cx="52" cy="145" rx="9" ry="24" fill="#FFFFFF" stroke="#49372C" strokeWidth="1.6" />
              <ellipse cx="208" cy="145" rx="9" ry="24" fill="#FFFFFF" stroke="#49372C" strokeWidth="1.6" />
              {/* Vùng Thượng đình */}
              <rect
                x="62"
                y="36"
                width="136"
                height="72"
                rx="16"
                fill={selectedId === 'thuong-dinh' ? '#B58A4B26' : 'transparent'}
                onClick={() => setSelectedId('thuong-dinh')}
                className="cursor-pointer"
              />
              {/* Vùng Trung đình */}
              <rect
                x="62"
                y="112"
                width="136"
                height="78"
                fill={selectedId === 'trung-dinh' ? '#B58A4B26' : 'transparent'}
                onClick={() => setSelectedId('trung-dinh')}
                className="cursor-pointer"
              />
              {/* Vùng Hạ đình */}
              <rect
                x="68"
                y="194"
                width="124"
                height="76"
                rx="22"
                fill={selectedId === 'ha-dinh' ? '#B58A4B26' : 'transparent'}
                onClick={() => setSelectedId('ha-dinh')}
                className="cursor-pointer"
              />
              {/* Đường phân chia Tam Đình */}
              <line x1="42" y1="110" x2="218" y2="110" stroke="#B58A4B" strokeDasharray="4 4" strokeWidth="1.4" />
              <line x1="42" y1="192" x2="218" y2="192" stroke="#B58A4B" strokeDasharray="4 4" strokeWidth="1.4" />
              {/* Ngũ quan */}
              <g onClick={() => setSelectedId('ngu-quan')} className="cursor-pointer">
                {/* Mày */}
                <path d="M84,118 Q100,111 116,118" fill="none" stroke={selectedId === 'ngu-quan' ? '#155B52' : '#30251F'} strokeWidth="2.5" strokeLinecap="round" />
                <path d="M144,118 Q160,111 176,118" fill="none" stroke={selectedId === 'ngu-quan' ? '#155B52' : '#30251F'} strokeWidth="2.5" strokeLinecap="round" />
                {/* Mắt */}
                <ellipse cx="100" cy="134" rx="13" ry="6" fill="none" stroke={selectedId === 'ngu-quan' ? '#155B52' : '#30251F'} strokeWidth="1.8" />
                <circle cx="100" cy="134" r="3" fill="#30251F" />
                <ellipse cx="160" cy="134" rx="13" ry="6" fill="none" stroke={selectedId === 'ngu-quan' ? '#155B52' : '#30251F'} strokeWidth="1.8" />
                <circle cx="160" cy="134" r="3" fill="#30251F" />
                {/* Mũi */}
                <path d="M130,132 L130,180 Q130,188 122,188 M130,188 Q138,188 138,184" fill="none" stroke={selectedId === 'ngu-quan' ? '#155B52' : '#30251F'} strokeWidth="1.8" strokeLinecap="round" />
                {/* Miệng */}
                <path d="M110,218 Q130,228 150,218" fill="none" stroke={selectedId === 'ngu-quan' ? '#155B52' : '#30251F'} strokeWidth="2" strokeLinecap="round" />
              </g>
              <text x="130" y="76" textAnchor="middle" className="text-[10px] fill-[#49372C] font-medium pointer-events-none">
                Thượng Đình
              </text>
              <text x="218" y="152" textAnchor="end" className="text-[10px] fill-[#49372C] font-medium pointer-events-none">
                Trung Đình
              </text>
              <text x="130" y="256" textAnchor="middle" className="text-[10px] fill-[#49372C] font-medium pointer-events-none">
                Hạ Đình
              </text>
            </svg>
          )}
        </div>

        {/* Danh sách nút chọn + Diễn giải chi tiết */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap gap-2">
            {zones.map((zone) => (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedId(zone.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                  selectedId === zone.id
                    ? 'bg-[#155B52] border-[#155B52] text-[#FFFFFF]'
                    : 'bg-[#F3EEE5] border-[#D9CBB8] text-[#30251F] hover:border-[#B58A4B]'
                }`}
              >
                {zone.label}
              </button>
            ))}
          </div>

          <div className="border border-[#D9CBB8] rounded-xl p-5 bg-[#F3EEE5]/50 space-y-4">
            <h3 className="text-2xl font-semibold text-[#30251F]">{activeZone.label}</h3>
            <div className="space-y-3 text-sm leading-relaxed">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#155B52] mb-1">
                  Quan sát & Đo lường hình thái
                </p>
                <p className="text-[#30251F]">{activeZone.observation}</p>
              </div>
              <div className="pt-3 border-t border-[#D9CBB8]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B58A4B] mb-1">
                  Diễn giải văn hóa truyền thống
                </p>
                <p className="text-[#49372C]">{activeZone.culturalMeaning}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
