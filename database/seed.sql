USE shopmini;

START TRANSACTION;

INSERT INTO categories (id, name) VALUES
  (1, 'Thời trang'),
  (2, 'Điện tử'),
  (3, 'Gia dụng'),
  (4, 'Phụ kiện');

INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Áo thun basic', 150000, 'https://placehold.co/400x300?text=Ao+thun', 'Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt.', 12, 1),
  ('Quần jean slim', 420000, 'https://placehold.co/400x300?text=Quan+jean', 'Quần jean co giãn nhẹ, ống đứng ôm vừa.', 5, 1),
  ('Tai nghe Bluetooth', 690000, 'https://placehold.co/400x300?text=Tai+nghe', 'Tai nghe không dây, pin 20 giờ, Bluetooth 5.3.', 0, 2),
  ('Bình giữ nhiệt 500ml', 185000, 'https://placehold.co/400x300?text=Binh+giu+nhiet', 'Bình giữ nhiệt bằng inox, dung tích 500 ml.', 20, 3),
  ('Balo laptop 15 inch', 550000, 'https://placehold.co/400x300?text=Balo+laptop', 'Balo có ngăn riêng cho laptop 15 inch.', 8, 4),
  ('Chuột không dây', 245000, 'https://placehold.co/400x300?text=Chuot+khong+day', 'Chuột không dây có đầu thu USB.', 15, 2),
  ('Áo khoác gió', 350000, 'https://placehold.co/400x300?text=Ao+khoac', 'Áo khoác nhẹ có mũ và khóa kéo.', 10, 1),
  ('Bàn phím USB', 290000, 'https://placehold.co/400x300?text=Ban+phim', 'Bàn phím có dây dùng cổng USB.', 14, 2),
  ('Hộp đựng thực phẩm', 89000, 'https://placehold.co/400x300?text=Hop+dung+thuc+pham', 'Hộp đựng thực phẩm có nắp kín.', 24, 3),
  ('Đèn bàn LED', 320000, 'https://placehold.co/400x300?text=Den+ban', 'Đèn bàn có ba mức sáng.', 9, 3),
  ('Móc khóa vải', 45000, 'https://placehold.co/400x300?text=Moc+khoa', 'Móc khóa bằng vải có vòng kim loại.', 25, 4),
  ('Ví da nam', 280000, 'https://placehold.co/400x300?text=Vi+da', 'Ví da bò thật, nhiều ngăn đựng thẻ.', 9, 4);

COMMIT;
