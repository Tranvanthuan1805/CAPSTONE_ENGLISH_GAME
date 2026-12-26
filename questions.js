// NGÂN HÀNG CÂU HỎI. Mỗi dòng một câu:
// Mã | Câu hỏi | Đáp án ĐÚNG | Sai 1 | Sai 2 | Sai 3 | Giải thích
// Mã = chủ điểm (V từ vựng, G ngữ pháp, P paraphrase, R reading) + mức (1: band 4-5, 2: band 5.5-6.5, 3: band 7+)
// Đáp án được xáo trộn khi hiện ra, nên đáp án đúng luôn viết đầu tiên.
window.BANK_TEXT = `
V1|A person who travels to work every day is a ______.|commuter|customer|consumer|competitor|Commuter: người đi lại hằng ngày giữa nhà và chỗ làm.
V1|The museum is free, so there is no entrance ______.|fee|fare|fine|salary|Fee là phí vào cửa hoặc phí dịch vụ. Fare là tiền vé tàu xe, fine là tiền phạt.
V1|Many families cannot ______ to buy a house in the city.|afford|allow|effort|provide|Afford to do something: đủ tiền để làm gì.
V1|We should ______ water by taking shorter showers.|save|spend|waste|pour|Save water: tiết kiệm nước. Waste nghĩa ngược lại là lãng phí.
V1|The opposite of "increase" is ______.|decrease|improve|expand|extend|Decrease: giảm. Rất hay dùng khi mô tả biểu đồ ở Writing Task 1.
V1|Smoking is ______ to your health.|harmful|helpful|careful|useful|Harmful to: có hại cho.
V1|She has a lot of work ______, so she got the job easily.|experience|experiment|expense|expert|Work experience: kinh nghiệm làm việc. Experiment là thí nghiệm.
V2|The number of tourists rose ______, from 2 million to 9 million in a year.|dramatically|slightly|gradually|marginally|Tăng hơn bốn lần trong một năm là mức tăng đột ngột, nên dùng dramatically.
V2|The government should ______ stricter laws on plastic waste.|impose|import|compose|propel|Impose a law/tax/ban: áp đặt, ban hành luật, thuế, lệnh cấm.
V2|Rapid urbanisation has led to a severe housing ______.|shortage|storage|shortcut|leakage|Housing shortage: tình trạng thiếu nhà ở.
V2|Older workers may struggle to ______ to new technology.|adapt|adopt|adept|admit|Adapt to: thích nghi với. Adopt là áp dụng hoặc nhận nuôi, không đi với to theo nghĩa này.
V2|Solar power is a ______ source of energy.|renewable|removable|reasonable|responsible|Renewable energy: năng lượng tái tạo.
V2|The figures remained ______ at 40% throughout the period.|stable|steep|sharp|scarce|Remain stable at: giữ ổn định ở mức. Cụm cần có cho Task 1.
V2|Children from ______ backgrounds often have less access to books.|disadvantaged|disappointed|discouraged|disconnected|Disadvantaged backgrounds: hoàn cảnh khó khăn.
V3|The new evidence ______ doubt on the earlier theory.|casts|throws away|puts off|draws up|Cast doubt on: làm dấy lên nghi ngờ về.
V3|Tourism can be a ______ sword: it brings money but damages nature.|double-edged|two-faced|twin-sided|double-ended|Double-edged sword: con dao hai lưỡi.
V3|The disease was once widespread but has now been virtually ______.|eradicated|elevated|exaggerated|evacuated|Eradicate: xoá sổ hoàn toàn, thường dùng với bệnh tật, nghèo đói.
V3|His argument is ______: it sounds convincing but is actually wrong.|specious|spacious|precious|species|Specious: nghe hợp lý nhưng sai. Dễ nhầm với spacious (rộng rãi).
V3|Water is becoming increasingly ______ in arid regions.|scarce|sparse|rare|seldom|Scarce chỉ tài nguyên không đủ dùng. Sparse là thưa thớt, thường dùng cho dân cư hoặc cây cối.
V3|The policy had the ______ effect of increasing the very crime it aimed to reduce.|perverse|diverse|reverent|versatile|Perverse effect: tác dụng ngược với mong muốn.
G1|She ______ in Hanoi since 2015.|has lived|lives|is living|was living|Since + mốc thời gian đi với hiện tại hoàn thành.
G1|There ______ many reasons for this problem.|are|is|has|have|Many reasons là số nhiều nên dùng there are.
G1|He is ______ than his brother.|taller|more tall|tallest|the tallest|Tính từ ngắn: thêm -er khi so sánh hơn.
G1|I look forward to ______ from you.|hearing|hear|heard|have heard|Look forward to + V-ing. To ở đây là giới từ. Hay dùng ở cuối thư Task 1 General.
G1|If it rains tomorrow, we ______ at home.|will stay|stayed|would stay|would have stayed|Câu điều kiện loại 1: If + hiện tại đơn, will + V.
G1|The report ______ by the students last week.|was written|wrote|is written|has written|Bị động ở quá khứ đơn: was/were + V3.
G1|She is interested ______ learning Spanish.|in|on|at|about|Interested in + danh từ hoặc V-ing.
G2|The number of cars ______ increased sharply in recent years.|has|have|are|were|The number of + danh từ số nhiều đi với động từ số ít. A number of mới đi với số nhiều.
G2|______ the high cost, many students choose to study abroad.|Despite|Although|However|Because|Despite + cụm danh từ. Although cần một mệnh đề đầy đủ phía sau.
G2|People ______ live near factories often have breathing problems.|who|which|whose|whom|Who thay cho người và làm chủ ngữ của live.
G2|If governments invested more in trains, there ______ fewer cars on the road.|would be|will be|are|would have been|Câu điều kiện loại 2: If + quá khứ đơn, would + V.
G2|The chart shows that sales fell ______ 20% to 15% over the year.|from|by|at|with|Fall from X to Y: giảm từ X xuống Y. Fall by là giảm đi một lượng.
G2|Neither the teacher nor the students ______ happy with the result.|were|was|is|has been|Neither A nor B: động từ chia theo danh từ gần nhất, ở đây là students.
G2|Not only ______ time, but it also reduces pollution.|does cycling save|cycling saves|cycling does save|saves cycling|Not only đứng đầu câu thì đảo ngữ: trợ động từ đứng trước chủ ngữ.
G3|Had the city acted earlier, the flood damage ______ far less severe.|would have been|would be|will have been|had been|Đảo ngữ của điều kiện loại 3: Had + S + V3, S + would have + V3.
G3|It is essential that every child ______ access to clean water.|have|has|had|having|Câu giả định: It is essential that + S + động từ nguyên mẫu.
G3|Rarely ______ such a rapid change in public opinion.|have we seen|we have seen|we saw|seen we have|Rarely đứng đầu câu thì đảo trợ động từ lên trước chủ ngữ.
G3|By 2050, the world's population ______ 9 billion, according to the forecast.|will have exceeded|has exceeded|had exceeded|exceeded|By + mốc tương lai đi với tương lai hoàn thành.
G3|______ in 1889, the tower still attracts millions of visitors.|Completed|Completing|Having completed|To complete|Rút gọn mệnh đề bị động bằng V3: toà tháp được hoàn thành.
G3|The more people rely on cars, ______ the air becomes.|the more polluted|more polluted|the most polluted|the pollution|So sánh kép: The more..., the more....
P1|Choose the closest meaning: "a lot of people"|numerous people|few people|certain people|other people|Numerous đồng nghĩa với a lot of, nhưng trang trọng hơn.
P1|Choose the closest meaning: "important"|crucial|minor|casual|typical|Crucial: rất quan trọng.
P1|Choose the closest meaning: "teenagers"|adolescents|infants|adults|pensioners|Adolescents: thanh thiếu niên. Đây là cặp thay thế thường gặp ở Reading.
P1|Which word can replace "show" in "The chart shows..."?|illustrates|decides|invents|performs|The chart illustrates: cách mở bài Task 1 thay cho shows.
P1|Choose the closest meaning: "to solve a problem"|to tackle a problem|to cause a problem|to ignore a problem|to predict a problem|Tackle a problem: giải quyết, xử lý vấn đề.
P1|Choose the closest meaning: "nowadays"|these days|in the past|one day|some day|These days đồng nghĩa với nowadays. One day và some day nói về tương lai.
P2|Choose the closest meaning: "The price doubled."|The price rose by 100%.|The price rose by 50%.|The price rose to 100%.|The price rose by 200%.|Tăng gấp đôi nghĩa là tăng thêm 100%.
P2|Choose the closest meaning: "Crime is on the rise."|Crime is increasing.|Crime is under control.|Crime is widely reported.|Crime is hard to measure.|On the rise: đang tăng.
P2|Choose the best paraphrase: "Some people think that homework is unnecessary."|It is argued by some that homework is not needed.|Most experts agree homework is harmful.|Homework is sometimes too difficult.|Some students never do homework.|Giữ đúng ý và phạm vi some people. Các câu khác đổi nghĩa gốc.
P2|"Roughly a quarter" is closest to ______.|about 25%|exactly 25%|about 40%|under 10%|Roughly: khoảng chừng. A quarter: 25%.
P2|Choose the closest meaning: "The benefits outweigh the drawbacks."|The advantages are greater than the disadvantages.|The advantages equal the disadvantages.|The disadvantages are more serious.|There are no disadvantages at all.|Outweigh: lớn hơn, vượt trội hơn.
P2|Choose the closest meaning: "in the long run"|eventually|immediately|occasionally|previously|In the long run: về lâu dài, rốt cuộc.
P3|Choose the best paraphrase: "He could hardly have done better."|His performance was excellent.|He should have tried harder.|He did not do very well.|He found the task hard.|Could hardly have done better: khó mà làm tốt hơn, tức là đã rất tốt.
P3|"The theory has been largely discredited" means the theory is ______.|no longer widely believed|now fully proven|still being tested|more popular than before|Discredited: mất uy tín, không còn được tin.
P3|Choose the closest meaning: "a negligible difference"|a difference too small to matter|a difference no one can explain|a difference caused by carelessness|a difference that keeps growing|Negligible: không đáng kể. Dễ nhầm với negligent (cẩu thả).
P3|"All but two of the samples were damaged" means ______.|only two samples were undamaged|only two samples were damaged|every sample was damaged|at least two more were damaged|All but two: tất cả trừ hai.
P3|Choose the best paraphrase: "The plan was anything but simple."|The plan was very complicated.|The plan was quite simple.|The plan was only simple.|Anyone could follow the plan.|Anything but: hoàn toàn không.
R1|"The library opens at 9 a.m. on weekdays and closes on Sundays." When can you NOT visit?|Sunday|Monday|Wednesday|Friday|Thư viện đóng cửa vào Chủ nhật.
R1|"Tom prefers cycling, although his office is only a short bus ride away." How does Tom like to travel?|By bike|By bus|By car|On foot|Prefers cycling là thông tin chính, phần bus là bẫy.
R1|"Bees are vital because they help plants reproduce." Why are bees important?|They help plants reproduce|They make honey for sale|They protect animals|They clean the air|Đáp án nằm ngay sau because.
R1|"Tickets cost $12, but students pay half price." How much does a student pay?|$6|$12|$10|$24|Half price của 12 đô là 6 đô.
R1|"The hotel, built in 1920, was turned into a school in 1965." What is the building now used as?|A school|A hotel|A hospital|A museum|Was turned into a school: được chuyển thành trường học.
R2|Text: "Coffee was first grown in Ethiopia before spreading to Yemen." Statement: "Coffee originated in Yemen."|False|True|Not Given|True or Not Given|Bài nói cà phê được trồng đầu tiên ở Ethiopia, trái với câu hỏi.
R2|Text: "The bridge carries 40,000 vehicles a day." Statement: "The bridge is the busiest in the country."|Not Given|True|False|True and False|Bài chỉ nêu số xe, không so sánh với các cầu khác.
R2|Text: "Few of the villagers had ever seen a doctor." Statement: "Most villagers had never seen a doctor."|True|False|Not Given|False or Not Given|Few nghĩa là rất ít người từng gặp, tức là đa số chưa từng.
R2|"Unlike its rivals, the firm refused to cut prices, and yet its sales grew." What is surprising?|Sales grew without lower prices|Rivals increased their prices|The firm cut its prices|Sales fell after the change|And yet báo hiệu điều trái với dự đoán: không giảm giá mà doanh số vẫn tăng.
R2|"The latter approach proved cheaper than the former." If the text discusses "surgery and medication" in that order, which was cheaper?|Medication|Surgery|Both cost the same|Neither was cheap|The latter: cái nhắc sau, tức là medication.
R3|Text: "The drug may reduce symptoms in some patients." Statement: "The drug cures the disease."|Not Given|True|False|True and False|May reduce symptoms chỉ nói về triệu chứng. Bài không khẳng định hay phủ nhận việc chữa khỏi.
R3|"Critics hailed the design as visionary; residents merely found it draughty." The residents' view was ______.|unimpressed|enthusiastic|neutral and informed|the same as the critics'|Merely found it draughty: họ chỉ thấy nhà bị lùa gió, tức là không ấn tượng.
R3|"Far from destroying jobs, automation has reshaped them." The writer believes automation ______.|has changed jobs rather than removed them|has destroyed most jobs|has had no effect on jobs|will destroy jobs in future|Far from + V-ing: không hề... mà ngược lại.
R3|"What was billed as a solution became part of the problem." The writer suggests the measure ______.|made things worse|solved the problem|cost too much money|was never introduced|Billed as: được quảng bá là. Kết quả lại thành một phần của vấn đề.
R3|"The study's small sample does not invalidate it, but it does call for caution." The writer thinks the findings are ______.|useful but not conclusive|completely worthless|beyond any doubt|deliberately misleading|Does not invalidate: vẫn có giá trị. Call for caution: cần thận trọng.
`;
