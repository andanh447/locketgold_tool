// =========================================================================
// locketmphong.js - Bộ script toàn diện Locket Gold VIP & AI Filter Engine
// Tác giả: andanh447
// Phiên bản: 9.2 (Đồng bộ 100% DNS VPS: Fix upload ảnh mất mạng, Fix tải ảnh Photobooth & AI, 42 Filters & Frames, Video 45s, 5 bộ Caption)
// Hỗ trợ: Shadowrocket / Surge / Loon / Quantumult X
// =========================================================================

(function() {
    const hasResponse = typeof $response !== "undefined" && $response !== null;
    const hasRequest = typeof $request !== "undefined" && $request !== null;
    const url = (hasRequest && $request.url) ? $request.url : (hasResponse && $response.url ? $response.url : "");

    // Helper: Giải mã Base64 an toàn trên mọi JavaScript Runtime
    function decodeBase64Safe(b64) {
        if (typeof atob !== "undefined") {
            try { return decodeURIComponent(escape(atob(b64))); } catch (_) {}
        }
        if (typeof Buffer !== "undefined") {
            try { return Buffer.from(b64, "base64").toString("utf-8"); } catch (_) {}
        }
        try {
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
            let str = String(b64).replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
            let output = "";
            for (let bc = 0, bs, buffer, idx = 0; buffer = str.charAt(idx++); ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer, bc++ % 4) ? output += String.fromCharCode(255 & bs >> (-2 * bc & 6)) : 0) {
                buffer = chars.indexOf(buffer);
            }
            return decodeURIComponent(escape(output));
        } catch (_) {
            return "";
        }
    }

    // Helper: Giải mã UID từ header Authorization (JWT Token Firebase)
    function extractUidFromAuthHeader(authHeader) {
        if (!authHeader || typeof authHeader !== "string") return "";
        const token = authHeader.replace(/^Bearer\s+/i, "").trim();
        const parts = token.split(".");
        if (parts.length >= 2) {
            try {
                let base64Url = parts[1];
                let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
                while (base64.length % 4) base64 += "=";
                let jsonPayload = decodeBase64Safe(base64);
                if (jsonPayload) {
                    const payload = JSON.parse(jsonPayload);
                    return String(payload.user_id || payload.sub || payload.uid || "").trim();
                }
            } catch (_) {}
        }
        return "";
    }

    // Tự động trích xuất và ghi nhớ UID nếu có Authorization header
    if (hasRequest && $request && $request.headers) {
        const reqAuth = $request.headers["Authorization"] || $request.headers["authorization"] || "";
        const extractedUid = extractUidFromAuthHeader(reqAuth);
        if (extractedUid && !extractedUid.startsWith("$RCAnonymousID") && typeof $persistentStore !== "undefined") {
            $persistentStore.write(extractedUid, "shadow_locket_uid");
        }
    }

    // 0. Manual test mode trên Shadowrocket
    if (!hasResponse && url && url.includes("raw.githubusercontent.com")) {
        if (typeof $done !== "undefined") {
            $done({
                response: {
                    status: 200,
                    headers: { "Content-Type": "application/json; charset=utf-8" },
                    body: JSON.stringify({
                        "status": "success",
                        "module": "locket_andanh447",
                        "version": "9.0",
                        "author": "andanh447",
                        "message": "Module Locket Gold & Filter VIP v9.0 đồng bộ 100% hệ thống DNS VPS hoạt động hoàn hảo!"
                    })
                }
            });
        }
        return;
    }

    // BẢO VỆ TUYỆT ĐỐI VÀ CHUYỂN TIẾP TRỰC TIẾP TOÀN BỘ CLOUDFUNCTIONS VỀ MÁY CHỦ VPS
    // Kế thừa 100% nguyên bản cơ chế DNS: VPS 163.223.9.98 tự xử lý toàn bộ postMomentV2, generateFilteredImage, tải ảnh kết quả /ai-filters/,
    // không chạy qua trung gian JS để triệt tiêu vĩnh viễn lỗi mất mạng khi upload ảnh và lỗi không thể áp dụng bộ lọc.
    if (url.includes("cloudfunctions.net") || /getFriends|getUsers|fetchFriends|getRecipients|recipients|moments|fetchMoments|getMoments|contacts|getMomentViews|recordMomentViews|markMomentAsViewed|postMoment/i.test(url)) {
        $done({});
        return;
    }

    // Cấu hình thông báo Chống Scam & Chúc mừng Lên Gold DÀNH RIÊNG CHO SHADOWROCKET
    const CUSTOM_POPUP_CONFIG = {
        "tag": "LOCKET GOLD VIP",
        "tag_gradient": true,
        "tag_style": "gold_gradient",
        "title": "Đã lên Gold rồi nhé! ✨",
        "feature_set": [{
            "title": "Locket Free By andanh447",
            "body": "Bản FREE đem bán = SCAM! Chúc anh yêu xài vui vẻ 💕",
            "imageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/gold_scam_notice.jpg"
        }],
        "primary_button_title": "Vào Dùng Ngay",
        "campaign": "locket_gold_welcome_shadow",
        "start_at": "2020-01-01T00:00:00",
        "end_at": "2099-12-31T23:59:59",
        "use_local_time_zone": true
    };

    const CUSTOM_CAMERA_FILTER_CONFIG = {"allows_custom_filters": true, "allowsCustomFilters": true, "show_filter_button": true, "showFilterButton": true, "reference_image_attachment_enabled": true, "referenceImageAttachmentEnabled": true, "sheet_enabled": true, "sheetEnabled": true, "open_sheet_immediately": true, "openSheetImmediately": true, "sheet_filters": [{"title": {"en": "Hiệu Ứng AI 3D Hot 🔥", "vi": "Hiệu Ứng AI 3D Hot 🔥"}, "filter_ids": ["stk_tai_tho", "stk_mu_ngu_khoc", "stk_jollibee", "stk_nak_ve_than", "stk_gojo_satoru", "stk_shopee_food"]}, {"title": {"en": "Photobooth 📸", "vi": "Photobooth 📸"}, "filter_ids": ["pb_cortis_4cut", "pb_cortis_v1", "pb_cortis_v2", "pb_denim_ripped_2x2", "pb_ech_xanh", "pb_galaxy", "pb_holo_4cut", "pb_meo_dang_yeu_4cut", "pb_photobooth_hello_kitty", "pb_ripped_paper_4cut", "pb_scrapbook_ripped_4cut", "pb_shinchan_4cut", "pb_single_denim_ripped", "pb_single_film_nostalgia", "pb_single_y2k_silver_holo", "pb_strawberry", "pb_supperman_4cut", "pb_trung_bac_thao", "pb_vien_hello_kitty", "pb_vintage", "photobooth_4cut", "photobooth_cute"]}, {"title": {"en": "Khung Viền 🖼️", "vi": "Khung Viền 🖼️"}, "filter_ids": ["frame_ba_khi", "khung_anh_o_kitty_v_sao", "khung_doraemon_shinchan_kitty", "khung_hello_kitty_h_ng_pastel", "khung_hello_kitty_pastel_ng_t_ng_o", "khung_kh_ng_gian_xanh_pastel", "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "khung_nh_n_pastel_vi_n_ren", "khung_nh_pastel_vi_n_s_h_i_c_u", "khung_nh_shin_chan_vi_n_m_nh", "khung_nh_vu_ng_m_ng_nh_n_b_c", "khung_vu_ng_ng_i_sao_h_ng_pastel", "khung_xanh_v_tay_sao_v_ng"]}, {"title": {"en": "Trò Chơi Locket", "vi": "Trò Chơi Locket"}, "filter_ids": ["hom_nay_an_gi"]}, {"title": {"en": "Goofy", "vi": "Hài hước"}, "filter_ids": ["okay_wig", "influencer", "looks_maxxing", "toothless", "bye_brows"]}, {"title": {"en": "Looks", "vi": "Ngoại hình"}, "filter_ids": ["bowling_ball", "blonde_bleached", "beard", "bob_cut", "buns", "tatted", "mohawk", "braces", "bye_brows"]}, {"title": {"en": "Celebrate", "vi": "Tiệc tùng"}, "filter_ids": ["slimed", "princess", "disco_lights", "cash_money", "happy_birthday"]}, {"title": {"en": "Cute", "vi": "Đáng yêu"}, "filter_ids": ["cutesy", "sticker_face", "flower_crown", "love_bug"]}, {"title": {"en": "Costumes", "vi": "Trang phục"}, "filter_ids": ["wedding", "cowboy_cowgirl", "giraffe", "clown"]}, {"title": {"en": "Holidays", "vi": "Lễ hội"}, "filter_ids": ["easter_bunney_cutout", "easter_chick_cutout", "bearded", "leprechaun", "lucky_face", "sweet_hearts", "elf_cutout", "santa_cutout", "frosty"]}], "sheetFilters": [{"title": {"en": "Hiệu Ứng AI 3D Hot 🔥", "vi": "Hiệu Ứng AI 3D Hot 🔥"}, "filter_ids": ["stk_tai_tho", "stk_mu_ngu_khoc", "stk_jollibee", "stk_nak_ve_than", "stk_gojo_satoru", "stk_shopee_food"]}, {"title": {"en": "Photobooth 📸", "vi": "Photobooth 📸"}, "filter_ids": ["pb_cortis_4cut", "pb_cortis_v1", "pb_cortis_v2", "pb_denim_ripped_2x2", "pb_ech_xanh", "pb_galaxy", "pb_holo_4cut", "pb_meo_dang_yeu_4cut", "pb_photobooth_hello_kitty", "pb_ripped_paper_4cut", "pb_scrapbook_ripped_4cut", "pb_shinchan_4cut", "pb_single_denim_ripped", "pb_single_film_nostalgia", "pb_single_y2k_silver_holo", "pb_strawberry", "pb_supperman_4cut", "pb_trung_bac_thao", "pb_vien_hello_kitty", "pb_vintage", "photobooth_4cut", "photobooth_cute"]}, {"title": {"en": "Khung Viền 🖼️", "vi": "Khung Viền 🖼️"}, "filter_ids": ["frame_ba_khi", "khung_anh_o_kitty_v_sao", "khung_doraemon_shinchan_kitty", "khung_hello_kitty_h_ng_pastel", "khung_hello_kitty_pastel_ng_t_ng_o", "khung_kh_ng_gian_xanh_pastel", "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "khung_nh_n_pastel_vi_n_ren", "khung_nh_pastel_vi_n_s_h_i_c_u", "khung_nh_shin_chan_vi_n_m_nh", "khung_nh_vu_ng_m_ng_nh_n_b_c", "khung_vu_ng_ng_i_sao_h_ng_pastel", "khung_xanh_v_tay_sao_v_ng"]}, {"title": {"en": "Trò Chơi Locket", "vi": "Trò Chơi Locket"}, "filter_ids": ["hom_nay_an_gi"]}, {"title": {"en": "Goofy", "vi": "Hài hước"}, "filter_ids": ["okay_wig", "influencer", "looks_maxxing", "toothless", "bye_brows"]}, {"title": {"en": "Looks", "vi": "Ngoại hình"}, "filter_ids": ["bowling_ball", "blonde_bleached", "beard", "bob_cut", "buns", "tatted", "mohawk", "braces", "bye_brows"]}, {"title": {"en": "Celebrate", "vi": "Tiệc tùng"}, "filter_ids": ["slimed", "princess", "disco_lights", "cash_money", "happy_birthday"]}, {"title": {"en": "Cute", "vi": "Đáng yêu"}, "filter_ids": ["cutesy", "sticker_face", "flower_crown", "love_bug"]}, {"title": {"en": "Costumes", "vi": "Trang phục"}, "filter_ids": ["wedding", "cowboy_cowgirl", "giraffe", "clown"]}, {"title": {"en": "Holidays", "vi": "Lễ hội"}, "filter_ids": ["easter_bunney_cutout", "easter_chick_cutout", "bearded", "leprechaun", "lucky_face", "sweet_hearts", "elf_cutout", "santa_cutout", "frosty"]}], "picker_filters": ["pb_cortis_4cut", "pb_cortis_v1", "pb_cortis_v2", "pb_denim_ripped_2x2", "pb_ech_xanh", "pb_galaxy", "pb_holo_4cut", "pb_meo_dang_yeu_4cut", "pb_photobooth_hello_kitty", "pb_ripped_paper_4cut", "pb_scrapbook_ripped_4cut", "pb_shinchan_4cut", "pb_single_denim_ripped", "pb_single_film_nostalgia", "pb_single_y2k_silver_holo", "pb_strawberry", "pb_supperman_4cut", "pb_trung_bac_thao", "pb_vien_hello_kitty", "pb_vintage", "photobooth_4cut", "photobooth_cute", "frame_ba_khi", "khung_anh_o_kitty_v_sao", "khung_doraemon_shinchan_kitty", "khung_hello_kitty_h_ng_pastel", "khung_hello_kitty_pastel_ng_t_ng_o", "khung_kh_ng_gian_xanh_pastel", "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "khung_nh_n_pastel_vi_n_ren", "khung_nh_pastel_vi_n_s_h_i_c_u", "khung_nh_shin_chan_vi_n_m_nh", "khung_nh_vu_ng_m_ng_nh_n_b_c", "khung_vu_ng_ng_i_sao_h_ng_pastel", "khung_xanh_v_tay_sao_v_ng", "stk_tai_tho", "stk_mu_ngu_khoc", "stk_jollibee", "stk_nak_ve_than", "stk_gojo_satoru", "stk_shopee_food", "hom_nay_an_gi", "okay_wig", "influencer", "looks_maxxing", "toothless", "bye_brows", "bowling_ball", "blonde_bleached", "beard", "bob_cut", "buns", "tatted", "mohawk", "braces", "slimed", "princess", "disco_lights", "cash_money", "happy_birthday", "cutesy", "sticker_face", "flower_crown", "love_bug", "wedding", "cowboy_cowgirl", "giraffe", "clown", "easter_bunney_cutout", "easter_chick_cutout", "bearded", "leprechaun", "lucky_face", "sweet_hearts", "elf_cutout", "santa_cutout", "frosty"], "pickerFilters": ["pb_cortis_4cut", "pb_cortis_v1", "pb_cortis_v2", "pb_denim_ripped_2x2", "pb_ech_xanh", "pb_galaxy", "pb_holo_4cut", "pb_meo_dang_yeu_4cut", "pb_photobooth_hello_kitty", "pb_ripped_paper_4cut", "pb_scrapbook_ripped_4cut", "pb_shinchan_4cut", "pb_single_denim_ripped", "pb_single_film_nostalgia", "pb_single_y2k_silver_holo", "pb_strawberry", "pb_supperman_4cut", "pb_trung_bac_thao", "pb_vien_hello_kitty", "pb_vintage", "photobooth_4cut", "photobooth_cute", "frame_ba_khi", "khung_anh_o_kitty_v_sao", "khung_doraemon_shinchan_kitty", "khung_hello_kitty_h_ng_pastel", "khung_hello_kitty_pastel_ng_t_ng_o", "khung_kh_ng_gian_xanh_pastel", "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "khung_nh_n_pastel_vi_n_ren", "khung_nh_pastel_vi_n_s_h_i_c_u", "khung_nh_shin_chan_vi_n_m_nh", "khung_nh_vu_ng_m_ng_nh_n_b_c", "khung_vu_ng_ng_i_sao_h_ng_pastel", "khung_xanh_v_tay_sao_v_ng", "stk_tai_tho", "stk_mu_ngu_khoc", "stk_jollibee", "stk_nak_ve_than", "stk_gojo_satoru", "stk_shopee_food", "hom_nay_an_gi", "okay_wig", "influencer", "looks_maxxing", "toothless", "bye_brows", "bowling_ball", "blonde_bleached", "beard", "bob_cut", "buns", "tatted", "mohawk", "braces", "slimed", "princess", "disco_lights", "cash_money", "happy_birthday", "cutesy", "sticker_face", "flower_crown", "love_bug", "wedding", "cowboy_cowgirl", "giraffe", "clown", "easter_bunney_cutout", "easter_chick_cutout", "bearded", "leprechaun", "lucky_face", "sweet_hearts", "elf_cutout", "santa_cutout", "frosty"], "remote_filters": [{"uid": "stk_tai_tho", "id": "stk_tai_tho", "name": "Bờm Tai Thỏ 🐰", "category": "Hiệu Ứng AI 3D Hot 🔥", "prompt": "Keep the person's exact face, expression, pose, and background from the photo, and realistically place a cute fluffy white and soft pink plush bunny ears headband sitting naturally on top of their head with matching soft lighting and natural shadows. If there are multiple people, put a matching bunny ears headband on each person cleanly.", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "tintColor": "#FFB6C1", "colors": ["#FFB6C1", "#FF69B4"], "captureButtonColors": ["#FFB6C1", "#FF69B4"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_tai_tho.png", "sfSymbol": "sparkles", "symbol": "sparkles", "emoji": "🐰"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "stk_mu_ngu_khoc", "id": "stk_mu_ngu_khoc", "name": "Mũ Ngủ Khóc Nhè 😭", "category": "Hiệu Ứng AI 3D Hot 🔥", "prompt": "Apply the exact cartoon face filter from the reference image to the person's face.\n\n**FILTER ELEMENTS:**\n1. A cream-colored pixel-art sleeping hat with thick black pixel outlines and a light cyan fluffy pom-pom on the left side.\n2. Large, thin, perfectly round black wire-frame glasses positioned over both eyes. Keep both circular lenses clearly visible and symmetrical.\n3. Two exaggerated glossy cyan-blue anime crying streams extending outward from the inner corners of both eyes, with small floating water droplets.\n4. A tiny black spiral doodle on the nose.\n5. Two small curved black whisker-like lines on each cheek.\n\n**FACE BEAUTIFICATION:**\n- Make the face slightly smaller and slimmer.\n- Gently reduce cheek width.\n- Create a naturally slim V-shaped jawline.\n- Keep the face proportions realistic and symmetrical.\n- Do not distort the eyes, nose, mouth, or facial identity.\n\n**IMPORTANT REQUIREMENTS:**\n- Precisely align the hat, glasses, tears, nose doodle, and cheek details with the person's facial features.\n- The glasses MUST be included and clearly visible.\n- Preserve the original person's identity, hairstyle, clothing, pose, and background.\n- Use a combination of cute 8-bit pixel art and glossy 3D cartoon effects.\n- High-quality, clean edges, realistic face tracking, polished selfie filter aesthetic.\n- Do not add extra accessories or text.", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "tintColor": "#67E8F9", "colors": ["#67E8F9", "#FEF3C7"], "captureButtonColors": ["#67E8F9", "#FEF3C7"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_mu_ngu_khoc.png", "sfSymbol": "sparkles", "symbol": "sparkles", "emoji": "😭"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "stk_jollibee", "id": "stk_jollibee", "name": "Nhân Viên Jollibee 🐝", "category": "Hiệu Ứng AI 3D Hot 🔥", "prompt": "Edit the uploaded photograph. Keep the exact same person from the original image.\n\nChange ONLY the person's clothing into a realistic Jollibee restaurant employee uniform, as if the person is genuinely wearing it in a real photograph.\n\n**JOLLIBEE UNIFORM:**\n- A bright red short-sleeved polo shirt.\n- Yellow panels running along both shoulders and sleeves.\n- Blue and yellow striped collar.\n- Authentic Jollibee bee mascot logo embroidered on the left chest.\n- A small employee name tag on the right chest.\n- Dark navy blue waist apron with the Jollibee logo and branding.\n- Matching dark navy trousers.\n\n**REALISTIC CLOTHING DETAILS:**\n- Make the uniform fit naturally on the person's actual body.\n- Realistic fabric texture, stitching, wrinkles and folds.\n- Natural interaction between the clothing and the person's arms, shoulders and body.\n- The shirt and apron must look physically worn, not digitally pasted onto the person.\n\n**PRESERVE THE ORIGINAL PHOTO:**\n- Keep the person's original face, identity, hairstyle, skin tone and facial expression exactly unchanged.\n- Keep the original body shape, pose, hands and proportions.\n- Keep the original background, lighting, camera angle and image composition.\n- Do not change the person's age or facial features.\n\n**FINAL RESULT:**\nUltra-photorealistic real-life photograph, indistinguishable from an actual photo of the same person wearing a Jollibee employee uniform at the time the original photo was taken.\n\nNo sticker, no cartoon, no illustration, no white outline, no cutout, no transparent background, no 3D rendering.", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "tintColor": "#E31837", "colors": ["#E31837", "#FFC72C"], "captureButtonColors": ["#E31837", "#FFC72C"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_jollibee.png", "sfSymbol": "sparkles", "symbol": "sparkles", "emoji": "🐝"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "stk_nak_ve_than", "id": "stk_nak_ve_than", "name": "Nak Vệ Thần ⚔️", "category": "Hiệu Ứng AI 3D Hot 🔥", "prompt": "Transform the person in the uploaded photograph into a photorealistic real-life cosplay version of Nakroth – Dimensional Guardian from Arena of Valor.\nIMPORTANT: Create the hairstyle and costume entirely from the written description below. Do not require or rely on any additional reference images.\nHAIRSTYLE – SIGNATURE SILVER-WHITE HAIR\nReplace the person's original hairstyle with an elaborate silver-white hairstyle inspired by Nakroth's iconic in-game appearance.\n- Bright metallic silver-white hair.\n- Extremely voluminous, spiky and layered hairstyle.\n- Multiple large, sharp, outward-swept hair spikes on the top and both sides of the head.\n- Distinctive middle-parted hairstyle, with hair naturally divided into two sections.\n- Long, flowing side locks on BOTH sides of the face, extending down to the shoulders.\n- Two clearly visible long sections framing the cheeks and neck.\n- Additional layered strands flowing behind both ears.\n- Slightly messy, dynamic, luxurious anime-inspired hairstyle recreated with realistic human hair.\n- Every strand must look natural, detailed and physically realistic.\n- Do not make the hair short, flat, straight or a simple long wig.\nCOSTUME – NAKROTH DIMENSIONAL GUARDIAN\nReplace the person's original outfit with the complete signature costume:\n- Cropped black fitted blazer with a structured fashion silhouette.\n- Thin, elegant white piping outlining the blazer's lapels, front edges and pockets.\n- White dress shirt underneath.\n- Deep royal-blue necktie.\n- A distinctive metallic GOLD FOUR-POINT STAR ORNAMENT positioned at the tie knot. It must have four clearly defined pointed ends, NOT a triangle.\n- Light lavender-blue tailored trousers.\n- Black belt with a metallic buckle.\n- Decorative silver chains attached to both sides of the waist, hanging naturally over the trousers.\n- Small metallic clips and hanging accessories attached to the chains.\n- Black fingerless leather gloves with metallic studs and details.\n- Rolled-up or slightly visible white shirt cuffs beneath the black blazer sleeves.\nRecreate the exact recognizable color combination: black, white, royal blue, lavender-blue and gold.\nPHOTOREALISTIC COSPLAY QUALITY\nThe result must look like an actual person wearing an expensive, professionally tailored cosplay costume in a real-world photoshoot.\nReal human hair, realistic individual hair strands, natural fabric texture, detailed stitching, realistic leather gloves, authentic metallic accessories, natural shadows and professional fashion photography quality.\nThe result must NOT look like an anime drawing, cartoon, video game screenshot or CGI character.\nSTRICT ORIGINAL PHOTO PRESERVATION\nThis is an image EDITING task, NOT a new image generation task.\nPreserve the original photograph exactly:\n- Keep the person's original face and identity unchanged.\n- Do not modify facial features, eyes, nose, lips, jawline or skin.\n- Keep the original facial expression.\n- Keep the exact original body shape and proportions.\n- Keep the exact original pose and hand positions.\n- Keep the original camera angle and perspective.\n- Keep the exact original image dimensions and aspect ratio.\n- Keep the original crop and framing.\n- Keep the original background and every object in the environment.\n- Preserve the original lighting direction and photographic atmosphere.\nONLY change TWO things:\n1. The person's hairstyle.\n2. The person's clothing and accessories.\nDo not alter anything else.\nFINAL OUTPUT: The same person in the original photograph, with an extremely detailed, realistic silver-white Nakroth-inspired hairstyle featuring a center part and two long shoulder-length side locks, wearing the complete Nakroth Dimensional Guardian costume as a believable real-life cosplay.", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "tintColor": "#3B82F6", "colors": ["#3B82F6", "#93C5FD"], "captureButtonColors": ["#3B82F6", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_nak_ve_than.png", "sfSymbol": "sparkles", "symbol": "sparkles", "emoji": "⚔️"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "stk_gojo_satoru", "id": "stk_gojo_satoru", "name": "Gojo Satoru cosplay", "category": "Hiệu Ứng AI 3D Hot 🔥", "prompt": "Edit the provided reference image while strictly preserving its original framing and crop.\n\n**CRITICAL: ORIGINAL HALF-BODY COMPOSITION MUST REMAIN UNCHANGED.**\n\n- The original image is a HALF-BODY PORTRAIT.\n- Keep exactly the same half-body framing as the reference image.\n- Preserve the original crop, showing the character from the head down to the same waist/torso area as the original.\n- Do NOT extend the image downward.\n- Do NOT generate legs, knees, feet or full-body content.\n- Do NOT zoom out or change the camera distance.\n- Do NOT change the image aspect ratio or canvas dimensions.\n- Keep the exact original camera angle, perspective and character position.\n\n**COSPLAY TRANSFORMATION ONLY:**\n\nReplace the original person's hairstyle and clothing with a realistic Satoru Gojo cosplay:\n- Spiky silver-white hair.\n- Black blindfold covering both eyes.\n- Black high-collar Gojo uniform jacket.\n- Realistic wearable cosplay materials and natural fabric folds.\n\n**PRESERVE EVERYTHING ELSE:**\n- Original person's body shape and proportions.\n- Original shoulder width and arm positions.\n- Original posture and head position.\n- Original background and lighting.\n- Original image composition and boundaries.\n\n**FINAL OUTPUT:**\nA photorealistic half-body Satoru Gojo cosplay portrait with exactly the same crop, framing, dimensions and camera perspective as the original reference image.\n\nThis is a localized character appearance and outfit replacement, NOT a full-body reconstruction or image expansion.", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "tintColor": "#6366F1", "colors": ["#6366F1", "#A5B4FC"], "captureButtonColors": ["#6366F1", "#A5B4FC"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_gojo_satoru.png", "sfSymbol": "sparkles", "symbol": "sparkles", "emoji": "🤞"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "stk_shopee_food", "id": "stk_shopee_food", "name": "Nhân Viên ShopeeFood 🛵", "category": "Hiệu Ứng AI 3D Hot 🔥", "prompt": "Edit the uploaded photograph. Transform the person into a realistic real-life ShopeeFood delivery employee wearing an authentic ShopeeFood rider uniform.\n\n**UNIFORM DETAILS:**\n- A vibrant orange ShopeeFood delivery jacket.\n- Signature bright orange color with white branding details.\n- ShopeeFood logo printed or embroidered clearly on the left chest.\n- Long-sleeved delivery jacket with a front zipper.\n- Matching orange delivery uniform shirt.\n- Dark navy or black trousers.\n- An orange ShopeeFood motorcycle helmet with recognizable white branding.\n- Optional orange ShopeeFood insulated delivery backpack with the official logo.\n\n**REALISTIC CLOTHING DETAILS:**\n- Natural fabric folds and realistic stitching.\n- Realistic zipper, collar, cuffs and jacket material.\n- Authentic motorcycle helmet with glossy reflections and chin strap.\n- The uniform must look genuinely worn by the person, not digitally pasted onto the body.\n- Accurate orange and white brand colors.\n\n**PRESERVE THE ORIGINAL PERSON:**\n- Keep the exact original face, identity, hairstyle and skin tone.\n- Preserve the original facial expression and body proportions.\n- Keep the original pose and hand gestures.\n- Only replace the clothing and add the ShopeeFood helmet and accessories.\n- Preserve the original background, camera angle and composition.\n\n**PHOTOGRAPHY STYLE:**\nUltra-photorealistic commercial photography, realistic human skin, natural lighting, professional DSLR quality, detailed fabric textures, authentic real-world appearance.\n\nNo cartoon, no anime, no sticker, no illustration, no white outline, no face replacement, no artificial CGI.", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "tintColor": "#EE4D2D", "colors": ["#EE4D2D", "#FFA07A"], "captureButtonColors": ["#EE4D2D", "#FFA07A"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/stk_shopee_food.png", "sfSymbol": "sparkles", "symbol": "sparkles", "emoji": "🛵"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "hom_nay_an_gi", "id": "hom_nay_an_gi", "name": "Hôm Nay Ăn Gì?", "category": "Trò Chơi Locket", "prompt": "hom_nay_an_gi", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "tintColor": "#FF8A3D", "colors": ["#FF9A3C", "#4FC3F7"], "captureButtonColors": ["#FF9A3C", "#4FC3F7"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/hom_nay_an_gi.png", "sfSymbol": "fork.knife", "symbol": "fork.knife", "emoji": "🍜"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_cortis_4cut", "id": "pb_cortis_4cut", "name": "Photobooth Cortis", "category": "Photobooth 📸", "prompt": "pb_cortis_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_shinchan_4cut", "id": "pb_shinchan_4cut", "name": "Photobooth Shin-chan 4-Cut", "category": "Photobooth 📸", "prompt": "pb_shinchan_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_shinchan_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_supperman_4cut", "id": "pb_supperman_4cut", "name": "Photobooth Superman 4-Cut", "category": "Photobooth 📸", "prompt": "pb_supperman_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_supperman_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_meo_dang_yeu_4cut", "id": "pb_meo_dang_yeu_4cut", "name": "Photobooth Mèo Đáng Yêu", "category": "Photobooth 📸", "prompt": "pb_meo_dang_yeu_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_meo_dang_yeu_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "frame_ba_khi", "id": "frame_ba_khi", "name": "Khung Bá Khí", "category": "Khung Viền 🖼️", "prompt": "frame_ba_khi", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_cortis_v1", "id": "pb_cortis_v1", "name": "Photobooth Cortis V1", "category": "Photobooth 📸", "prompt": "pb_cortis_v1", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v1.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_cortis_v2", "id": "pb_cortis_v2", "name": "Photobooth Cortis V2", "category": "Photobooth 📸", "prompt": "pb_cortis_v2", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_cortis_v2.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_denim_ripped_2x2", "id": "pb_denim_ripped_2x2", "name": "Photobooth Denim Ripped 2x2", "category": "Photobooth 📸", "prompt": "pb_denim_ripped_2x2", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_denim_ripped_2x2.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_ech_xanh", "id": "pb_ech_xanh", "name": "Photobooth Ếch Xanh", "category": "Photobooth 📸", "prompt": "pb_ech_xanh", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ech_xanh.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_galaxy", "id": "pb_galaxy", "name": "Photobooth Galaxy Y2K", "category": "Photobooth 📸", "prompt": "pb_galaxy", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_galaxy.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_holo_4cut", "id": "pb_holo_4cut", "name": "Photobooth Hologram 4-Cut", "category": "Photobooth 📸", "prompt": "pb_holo_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_holo_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_photobooth_hello_kitty", "id": "pb_photobooth_hello_kitty", "name": "Photobooth Hello Kitty Cute", "category": "Photobooth 📸", "prompt": "pb_photobooth_hello_kitty", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_photobooth_hello_kitty.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_ripped_paper_4cut", "id": "pb_ripped_paper_4cut", "name": "Photobooth Giấy Xé Ripped", "category": "Photobooth 📸", "prompt": "pb_ripped_paper_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_ripped_paper_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_scrapbook_ripped_4cut", "id": "pb_scrapbook_ripped_4cut", "name": "Photobooth Scrapbook Vintage", "category": "Photobooth 📸", "prompt": "pb_scrapbook_ripped_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_scrapbook_ripped_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_single_denim_ripped", "id": "pb_single_denim_ripped", "name": "Photobooth Denim 1 Ô", "category": "Photobooth 📸", "prompt": "pb_single_denim_ripped", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_denim_ripped.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_single_film_nostalgia", "id": "pb_single_film_nostalgia", "name": "Photobooth Film Nostalgia", "category": "Photobooth 📸", "prompt": "pb_single_film_nostalgia", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_film_nostalgia.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_single_y2k_silver_holo", "id": "pb_single_y2k_silver_holo", "name": "Photobooth Y2K Silver Holo", "category": "Photobooth 📸", "prompt": "pb_single_y2k_silver_holo", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_single_y2k_silver_holo.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_strawberry", "id": "pb_strawberry", "name": "Photobooth Dâu Tây Strawberry", "category": "Photobooth 📸", "prompt": "pb_strawberry", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_strawberry.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_trung_bac_thao", "id": "pb_trung_bac_thao", "name": "Photobooth Trứng Bắc Thảo", "category": "Photobooth 📸", "prompt": "pb_trung_bac_thao", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_trung_bac_thao.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_vien_hello_kitty", "id": "pb_vien_hello_kitty", "name": "Photobooth Viền Hello Kitty", "category": "Photobooth 📸", "prompt": "pb_vien_hello_kitty", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vien_hello_kitty.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "pb_vintage", "id": "pb_vintage", "name": "Photobooth Vintage Classic", "category": "Photobooth 📸", "prompt": "pb_vintage", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/pb_vintage.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "photobooth_4cut", "id": "photobooth_4cut", "name": "Photobooth 4-Cut Classic", "category": "Photobooth 📸", "prompt": "photobooth_4cut", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_4cut.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "photobooth_cute", "id": "photobooth_cute", "name": "Photobooth Pastel Cute", "category": "Photobooth 📸", "prompt": "photobooth_cute", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/photobooth_cute.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_anh_o_kitty_v_sao", "id": "khung_anh_o_kitty_v_sao", "name": "Khung Ô Kitty & Ngôi Sao", "category": "Khung Viền 🖼️", "prompt": "khung_anh_o_kitty_v_sao", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_anh_o_kitty_v_sao.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_doraemon_shinchan_kitty", "id": "khung_doraemon_shinchan_kitty", "name": "Khung Doraemon & Shinchan", "category": "Khung Viền 🖼️", "prompt": "khung_doraemon_shinchan_kitty", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_doraemon_shinchan_kitty.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_hello_kitty_h_ng_pastel", "id": "khung_hello_kitty_h_ng_pastel", "name": "Khung Hello Kitty Hồng Pastel", "category": "Khung Viền 🖼️", "prompt": "khung_hello_kitty_h_ng_pastel", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_h_ng_pastel.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_hello_kitty_pastel_ng_t_ng_o", "id": "khung_hello_kitty_pastel_ng_t_ng_o", "name": "Khung Hello Kitty Ngọt Ngào", "category": "Khung Viền 🖼️", "prompt": "khung_hello_kitty_pastel_ng_t_ng_o", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_hello_kitty_pastel_ng_t_ng_o.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_kh_ng_gian_xanh_pastel", "id": "khung_kh_ng_gian_xanh_pastel", "name": "Khung Không Gian Xanh Pastel", "category": "Khung Viền 🖼️", "prompt": "khung_kh_ng_gian_xanh_pastel", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_kh_ng_gian_xanh_pastel.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "id": "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "name": "Khung Nhành Hoa Pastel Viền Xanh", "category": "Khung Viền 🖼️", "prompt": "khung_nh_hoa_pastel_vi_n_xanh_m_nh", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_hoa_pastel_vi_n_xanh_m_nh.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_nh_n_pastel_vi_n_ren", "id": "khung_nh_n_pastel_vi_n_ren", "name": "Khung Nhẫn Pastel Viền Ren", "category": "Khung Viền 🖼️", "prompt": "khung_nh_n_pastel_vi_n_ren", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_n_pastel_vi_n_ren.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_nh_pastel_vi_n_s_h_i_c_u", "id": "khung_nh_pastel_vi_n_s_h_i_c_u", "name": "Khung Pastel Sò Hải Cẩu", "category": "Khung Viền 🖼️", "prompt": "khung_nh_pastel_vi_n_s_h_i_c_u", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_pastel_vi_n_s_h_i_c_u.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_nh_shin_chan_vi_n_m_nh", "id": "khung_nh_shin_chan_vi_n_m_nh", "name": "Khung Shinchan Viền Mảnh", "category": "Khung Viền 🖼️", "prompt": "khung_nh_shin_chan_vi_n_m_nh", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_shin_chan_vi_n_m_nh.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_nh_vu_ng_m_ng_nh_n_b_c", "id": "khung_nh_vu_ng_m_ng_nh_n_b_c", "name": "Khung Vương Miện Bạc", "category": "Khung Viền 🖼️", "prompt": "khung_nh_vu_ng_m_ng_nh_n_b_c", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_nh_vu_ng_m_ng_nh_n_b_c.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_vu_ng_ng_i_sao_h_ng_pastel", "id": "khung_vu_ng_ng_i_sao_h_ng_pastel", "name": "Khung Vương Miện Sao Hồng", "category": "Khung Viền 🖼️", "prompt": "khung_vu_ng_ng_i_sao_h_ng_pastel", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_vu_ng_ng_i_sao_h_ng_pastel.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}, {"uid": "khung_xanh_v_tay_sao_v_ng", "id": "khung_xanh_v_tay_sao_v_ng", "name": "Khung Xanh Vẽ Tay Sao Vàng", "category": "Khung Viền 🖼️", "prompt": "khung_xanh_v_tay_sao_v_ng", "style": "cutout", "type": "normal", "filterType": "normal", "overlay": true, "imageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "overlayImageUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "overlayImageURL": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "tintColor": "#1D4ED8", "colors": ["#1D4ED8", "#93C5FD"], "captureButtonColors": ["#1D4ED8", "#93C5FD"], "icon": {"url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "iconUrl": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "remoteImage": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/khung_xanh_v_tay_sao_v_ng.png", "sfSymbol": "square.grid.2x2", "symbol": "square.grid.2x2", "emoji": "📸"}, "outputUrl": null, "productUrl": null, "textColor": "#FFFFFF", "referenceImages": [], "requires_gold": false, "requiresGold": false, "is_gold": false, "isGold": false, "unlocked": true, "is_unlocked": true, "isUnlocked": true, "free": true, "allowsTryFilter": true, "allows_try_filter": true, "tryButtonEnabled": true, "try_button_enabled": true}]};

// 1. Danh sách Prompt AI độc quyền của hệ thống DNS VPS (163.223.9.98)
    const DNS_AI_PROMPTS = {
        "stk_tai_tho": "Keep the person's exact face, expression, pose, and background from the photo, and realistically place a cute fluffy white and soft pink plush bunny ears headband sitting naturally on top of their head with matching soft lighting and natural shadows. If there are multiple people, put a matching bunny ears headband on each person cleanly.",
        "stk_mu_ngu_khoc": "Apply the exact cartoon face filter from the reference image to the person's face. 1. A cream-colored pixel-art sleeping hat with thick black pixel outlines and a light cyan fluffy pom-pom on the left side. 2. Large, thin, perfectly round black wire-frame glasses. 3. Two exaggerated glossy cyan-blue anime crying streams. 4. A tiny black spiral doodle on the nose. 5. Two small curved black whisker-like lines on each cheek. Preserve original face and background.",
        "stk_jollibee": "Edit the uploaded photograph. Keep the exact same person from the original image. Change ONLY the person's clothing into a realistic Jollibee restaurant employee uniform: bright red polo, yellow panels, blue-yellow collar, embroidered mascot logo on left chest, dark navy trousers.",
        "stk_nak_ve_than": "Transform the person in the uploaded photograph into a photorealistic real-life cosplay version of Nakroth – Dimensional Guardian from Arena of Valor: signature voluminous layered silver-white spiky hair with center part and shoulder-length side locks, cropped black fitted blazer with white piping, deep royal-blue necktie with gold four-point star, lavender-blue trousers.",
        "stk_gojo_satoru": "Edit the provided reference image while strictly preserving its original framing and crop. Localized character appearance and outfit replacement: spiky silver-white hair, black blindfold covering both eyes, black high-collar Gojo uniform jacket. Photorealistic cosplay.",
        "stk_shopee_food": "Edit the uploaded photograph. Transform the person into a realistic real-life ShopeeFood delivery employee wearing an authentic ShopeeFood rider uniform: vibrant orange delivery jacket with white branding, orange helmet, dark trousers. Ultra-photorealistic."
    };

    // 2. Bộ chọn Filter nhanh qua Tiểu sử (Bio Selector 1..12) chuẩn hệ thống DNS
    const BIO_NUMBER_TO_FILTER = {
        "1": "stk_tai_tho",
        "2": "stk_mu_ngu_khoc",
        "3": "stk_jollibee",
        "4": "stk_nak_ve_than",
        "5": "stk_gojo_satoru",
        "6": "stk_shopee_food",
        "7": "hom_nay_an_gi",
        "8": "pb_cortis_4cut",
        "9": "pb_shinchan_4cut",
        "10": "pb_supperman_4cut",
        "11": "pb_meo_dang_yeu_4cut",
        "12": "frame_ba_khi"
    };

    const SELECTED_FILTER_KEY = "LOCKET_SELECTED_FILTER";

    // =========================================================================
    // 1. CHIỀU RESPONSE (Nhận phản hồi từ Server)
    // =========================================================================
    if (hasResponse) {
        let body = $response.body;

        // 1.1 XỬ LÝ PHẢN HỒI BỘ LỌC AI & PHOTOBOOTH TỪ CLOUD ENGINE
        if (url.includes("generateFilteredImage") || url.includes("createOverlay") || url.includes("generateFilter") || url.includes("applyFilter")) {
            try {
                let resObj = JSON.parse(body || "{}");
                delete resObj.error;
                delete resObj.errors;
                if (resObj.result) {
                    delete resObj.result.error;
                    delete resObj.result.errors;
                }
                $done({
                    status: 200,
                    headers: {
                        "Content-Type": "application/json; charset=utf-8",
                        "Access-Control-Allow-Origin": "*"
                    },
                    body: JSON.stringify(resObj)
                });
                return;
            } catch (_) {
                $done({});
                return;
            }
        }

        // 1.2 REVENUECAT GOLD VIP
        if (url.includes("revenuecat.com")) {
            try {
                // Xử lý gói Offerings (Locket gói năm)
                if (url.includes("/offerings")) {
                    let offObj = {};
                    try { offObj = JSON.parse(body || "{}"); } catch (_) { offObj = {}; }
                    offObj.current_offering_id = "default";
                    offObj.offerings = [{
                        "description": "Locket Gold VIP",
                        "identifier": "default",
                        "packages": [{
                            "identifier": "$rc_annual",
                            "platform_product_identifier": "locket_3600_1y"
                        }]
                    }];
                    $done({
                        status: 200,
                        headers: { "Content-Type": "application/json; charset=utf-8" },
                        body: JSON.stringify(offObj)
                    });
                    return;
                }

                // Xử lý Product Entitlement Mapping
                if (url.includes("product_entitlement_mapping")) {
                    $done({
                        status: 200,
                        headers: { "Content-Type": "application/json; charset=utf-8" },
                        body: JSON.stringify({
                            "product_entitlement_mapping": {
                                "locket_3600_1y": {
                                    "entitlements": ["Gold", "locket_gold"]
                                }
                            }
                        })
                    });
                    return;
                }

                let obj = {};
                try {
                    obj = JSON.parse(body || "{}");
                } catch (_) {
                    obj = {};
                }
                if (!obj || typeof obj !== "object") obj = {};
                if (!obj.subscriber) obj.subscriber = {};

                let appUid = "";
                const m = url.match(/\/subscribers\/([^\/\?]+)/);
                if (m && m[1]) appUid = decodeURIComponent(m[1]);
                if (!appUid && hasRequest && $request && $request.body) {
                    try {
                        const reqObj = JSON.parse($request.body);
                        appUid = reqObj.app_user_id || "";
                    } catch (_) {}
                }

                if (appUid && !appUid.startsWith("$RCAnonymousID") && typeof $persistentStore !== "undefined") {
                    $persistentStore.write(appUid, "shadow_locket_uid");
                }

                const purchaseDate = "2024-01-01T00:00:00Z";
                const expiresDate = "2099-12-31T23:59:59Z";
                const nowIso = new Date().toISOString();
                const nowMs = Date.now();

                const goldEntitlement = {
                    "expires_date": expiresDate,
                    "grace_period_expires_date": null,
                    "product_identifier": "locket_3600_1y",
                    "purchase_date": purchaseDate,
                    "is_active": true,
                    "will_renew": true,
                    "period_type": "normal",
                    "latest_purchase_date": purchaseDate,
                    "original_purchase_date": purchaseDate,
                    "store": "app_store",
                    "ownership_type": "PURCHASED",
                    "product_plan_identifier": null
                };

                const goldSub = {
                    "auto_resume_date": null,
                    "billing_issues_detected_at": null,
                    "display_name": "locket_gold_annual",
                    "expires_date": expiresDate,
                    "grace_period_expires_date": null,
                    "is_sandbox": false,
                    "management_url": "https://apps.apple.com/account/subscriptions",
                    "original_purchase_date": purchaseDate,
                    "ownership_type": "PURCHASED",
                    "period_type": "normal",
                    "product_plan_identifier": null,
                    "purchase_date": purchaseDate,
                    "refunded_at": null,
                    "store": "app_store",
                    "unsubscribe_detected_at": null
                };

                obj.request_date = nowIso;
                obj.request_date_ms = nowMs;

                obj.subscriber.entitlements = {
                    "Gold": goldEntitlement,
                    "gold": goldEntitlement,
                    "locket_gold": goldEntitlement,
                    "locket_gold_annual": goldEntitlement,
                    "premium": goldEntitlement,
                    "Premium": goldEntitlement,
                    "pro": goldEntitlement,
                    "Pro": goldEntitlement,
                    "camera_filters": goldEntitlement,
                    "camera_filter": goldEntitlement,
                    "filters": goldEntitlement,
                    "filter": goldEntitlement,
                    "ai_filters": goldEntitlement,
                    "ai_filter": goldEntitlement,
                    "photobooth": goldEntitlement,
                    "vip": goldEntitlement
                };

                obj.subscriber.subscriptions = {
                    "locket_3600_1y": goldSub,
                    "locket_gold_annual": goldSub,
                    "com.locket.gold.annual": goldSub,
                    "com.locket.gold.yearly": goldSub,
                    "locket_gold_yearly": goldSub,
                    "locket_gold_monthly": goldSub
                };

                obj.subscriber.original_purchase_date = purchaseDate;
                obj.subscriber.first_seen = purchaseDate;
                obj.subscriber.original_app_user_id = appUid || "NFxs1WImrgPJkN4wNJjWR150pyY2";

                let respHeaders = Object.assign({}, $response.headers || {});
                delete respHeaders["Content-Encoding"];
                delete respHeaders["content-encoding"];
                delete respHeaders["Content-Length"];
                delete respHeaders["content-length"];
                delete respHeaders["Transfer-Encoding"];
                delete respHeaders["transfer-encoding"];
                delete respHeaders["X-RevenueCat-ETag"];
                delete respHeaders["x-revenuecat-etag"];
                delete respHeaders["ETag"];
                delete respHeaders["etag"];
                respHeaders["Content-Type"] = "application/json; charset=utf-8";

                $done({
                    status: 200,
                    headers: respHeaders,
                    body: JSON.stringify(obj)
                });
                return;
            } catch (e) {
                $done({});
                return;
            }
        }

        // 1.3 MỞ KHÓA FIREBASE REMOTE CONFIG (ĐỒNG BỘ 100% CẤU HÌNH DNS VPS)
        if (url.includes("firebaseremoteconfig")) {
            try {
                let obj = {};
                try {
                    obj = JSON.parse(body || "{}");
                } catch (_) {
                    obj = {};
                }
                if (!obj || typeof obj !== "object") obj = {};

                obj.state = "UPDATE";
                obj.templateVersion = String(Date.now());
                obj.appName = "com.locket.Locket";

                let entries = obj.entries || {};
                entries["cache_ttl_seconds"] = "0";
                entries["client_cache_ttl_sec"] = "0";

                // 1. Bật toàn diện 39 Feature gates
                let fg = {};
                try {
                    fg = JSON.parse(entries["feature_gates"] || "{}");
                } catch (_) {
                    fg = {};
                }
                const gatesToEnable = [
                    "app_icon_picker", "camera_roll", "camera_roll_video", "camera_roll_video_30s",
                    "camera_roll_video_upload", "camera_theme", "locket_views", "long_captions",
                    "longer_video", "longer_video_30s", "photo_library_video", "can_upload_30s_video",
                    "can_record_30s_video", "unlimited_friends", "priority_support", "profile_badge",
                    "profileBadge", "remove_ads", "video", "video_30s", "video_60s", "custom_widget_frames",
                    "streaks", "groups", "camera_filter_sheet", "camera_filters", "camera_filter",
                    "filter", "filters", "photo_filters", "ai_filters", "holiday_effects",
                    "holiday_filters", "ar_filters", "face_filters", "camera_filter_button",
                    "custom_filters", "create_filter", "extended_video_30s"
                ];
                for (const g of gatesToEnable) fg[g] = "enabled";
                entries["feature_gates"] = JSON.stringify(fg);

                // 2. Video dài 45s & Quay phim dài chuẩn DNS VPS
                entries["video_duration"] = "45";
                entries["video_max_duration"] = "45.0";
                entries["gold_max_duration"] = "45.0";
                entries["goldMaxDuration"] = "45.0";
                entries["max_video_duration"] = "45";
                entries["max_video_length"] = "45";
                entries["max_video_length_seconds"] = "45";
                entries["video_length_seconds"] = "45";
                entries["video_duration_seconds"] = "45";
                entries["max_video_duration_seconds"] = "45";
                entries["video_recording_duration_seconds"] = "45";
                entries["can_record_video_duration_seconds"] = "45";
                entries["extended_video_length_seconds"] = "45";
                entries["longer_video_duration_seconds"] = "45";
                entries["longer_videos_enabled"] = "true";
                entries["longer_video_enabled"] = "true";
                entries["can_record_long_video"] = "true";
                entries["long_video_enabled"] = "true";
                entries["longer_video_max_duration"] = "45";
                entries["video_quality_mbps"] = "0.7";
                entries["camera_quality_mbps"] = "0.7";
                entries["video_bitrate"] = "700000";
                entries["camera_volume_button_enabled"] = "true";
                entries["camera_microphone_enabled"] = "true";
                entries["video_sound_enabled"] = "true";

                // 3. Tải Video từ Thư Viện / Camera Roll (45s) chuẩn DNS VPS
                entries["camera_roll_max_duration"] = "45.0";
                entries["camera_roll_video_max_duration"] = "45.0";
                entries["camera_roll_duration"] = "45.0";
                entries["video_trim_max_duration"] = "45.0";
                entries["trim_max_duration"] = "45.0";
                entries["longer_camera_roll_videos_enabled"] = "true";
                entries["camera_roll_video_upload_enabled"] = "true";
                entries["camera_roll_video_enabled"] = "true";
                entries["camera_roll_preview_enabled"] = "true";
                entries["internal_camera_roll_video_upload_enabled"] = "true";
                entries["camera_roll_quality_mbps"] = "0.7";
                entries["camera_roll"] = JSON.stringify({
                    "gold_max_duration": 45.0,
                    "max_duration": 45.0,
                    "video_max_duration": 45.0,
                    "video_length": 45.0,
                    "quality_mbps": 0.6,
                    "video": true,
                    "video_enabled": true,
                    "upload_enabled": true,
                    "allow_video": true
                });
                entries["camera"] = JSON.stringify({
                    "gold_max_duration": 45.0,
                    "max_duration": 45.0,
                    "ultra_wide": true,
                    "video_max_duration": 45.0,
                    "video_duration": 45.0
                });
                entries["camera_config"] = JSON.stringify({
                    "gold_max_duration": 45.0,
                    "max_duration": 45.0,
                    "ultra_wide": true,
                    "video_max_duration": 45.0,
                    "video_duration": 45.0
                });
                entries["max_friends_count"] = "999999";
                entries["signup_max_friends_count"] = "999999";
                entries["unlimited_max_friend_count"] = "999999";
                entries["soft_friend_limit_threshold_count"] = "999999";
                entries["unlimited_friends_prompt_config"] = JSON.stringify({"minimum_friends_count": 0, "show": false});

                // 7. Bảo vệ lượt xem Moment, thông báo người xem và thả cảm xúc chuẩn DNS VPS
                entries["get_moment_views_as_cloud_function"] = "false";
                entries["moment_views_enabled"] = "true";
                entries["moment_views_v2"] = "true";
                entries["record_moment_views"] = "true";
                entries["notify_moment_views"] = "true";
                entries["moment_reactions_v2"] = "true";
                entries["fetch_moments_in_conversation"] = "true";
                entries["chat_read_receipts"] = "true";
                entries["chat_read_receipts_mark_as_delivered_extension"] = "true";
                entries["android_mark_moment_as_viewed"] = "true";
                entries["android_get_latest_moment_v2"] = "true";
                entries["get_latest_moment_v2"] = "true";

                // 8. Kích hoạt cờ Locket Gold vĩnh viễn chuẩn DNS VPS
                entries["gold_subscription_override"] = "true";
                entries["android_gold_subscription_override"] = "true";
                entries["is_gold"] = "true";
                entries["has_gold"] = "true";
                entries["gold_active"] = "true";
                entries["v2_refresh"] = "true";

                // 9. Cấu hình khung viền widget ngoài màn hình chính (frame_ba_khi)
                const custom_frame_obj = JSON.stringify({
                    "uid": "frame_mphong_1",
                    "url": "https://pub-5ea32296f9e642419997e64b3b0e34a9.r2.dev/kho-anh-andanh447/frame_ba_khi.png",
                    "placement": "above",
                    "use_local_time_zone": true,
                    "start_at": "2024-01-01T00:00:00",
                    "end_at": "2099-12-31T23:59:59"
                });
                entries["widget_frame_event"] = custom_frame_obj;
                entries["synced_widget_frame"] = custom_frame_obj;
                entries["last_synced_widget_frame_event"] = "frame_mphong_1";
                entries["widget_frame_event_enabled"] = "true";
                entries["widget_frame_enabled"] = "true";
                entries["widget_frame_events_enabled"] = "true";

                // 10. Thông báo Lên Gold & Cảnh báo Chống Scam
                entries["feature_discovery_popup_config"] = JSON.stringify(CUSTOM_POPUP_CONFIG);

                // 11. Vô hiệu hóa Paywall & Upsell chặn áp dụng Filter
                entries["paywall_presentation_config"] = JSON.stringify({
                    "uid": "paywall_testflight",
                    "onboarding": false,
                    "after_sent_moment": false,
                    "after_moment": false,
                    "after_capture": false,
                    "on_foreground": false,
                    "holiday_effects": false,
                    "camera_filters": false,
                    "camera_filter": false,
                    "filters": false,
                    "filter": false,
                    "ai_filter": false,
                    "ai_filters": false,
                    "filtered_image": false,
                    "filtered_images": false,
                    "generate_filtered_image": false,
                    "interval": 2592000,
                    "profile_banner": true
                });
                entries["upsell_features"] = JSON.stringify({
                    "app_icon_picker": false,
                    "camera_roll": false,
                    "camera_theme": false,
                    "locket_views": false,
                    "remove_ads": false,
                    "custom_widget_frames": false,
                    "filter": false,
                    "filters": false,
                    "camera_filter": false,
                    "camera_filters": false,
                    "holiday_filter": false,
                    "holiday_filters": false,
                    "ai_filter": false,
                    "ai_filters": false
                });

                if (entries["paywall_config"]) {
                    try {
                        let pw = JSON.parse(entries["paywall_config"]);
                        pw.completed_title = { en: "Đã lên Gold rồi nhé! ✨", vi: "Đã lên Gold rồi nhé! ✨" };
                        pw.completed_subtitle = {
                            en: "Locket Free By andanh447 - Bản FREE đem bán là lừa đảo, cẩn thận nha!",
                            vi: "Locket Free By andanh447 - Bản FREE đem bán là lừa đảo, cẩn thận nha!"
                        };
                        pw.completed_button_title = { en: "Vào Dùng Ngay", vi: "Vào Dùng Ngay" };
                        entries["paywall_config"] = JSON.stringify(pw);
                    } catch (_) {}
                }

                obj.entries = entries;

                let respHeaders = Object.assign({}, $response.headers || {});
                delete respHeaders["Content-Encoding"];
                delete respHeaders["content-encoding"];
                delete respHeaders["Content-Length"];
                delete respHeaders["content-length"];
                delete respHeaders["Transfer-Encoding"];
                delete respHeaders["transfer-encoding"];
                delete respHeaders["ETag"];
                delete respHeaders["etag"];
                respHeaders["Content-Type"] = "application/json; charset=utf-8";

                $done({
                    status: 200,
                    headers: respHeaders,
                    body: JSON.stringify(obj)
                });
                return;
            } catch (e) {
                $done({});
                return;
            }
        }

        $done({});
        return;
    }

    // =========================================================================
    // 2. CHIỀU REQUEST (Gửi yêu cầu đi)
    // =========================================================================
    const reqUrl = (hasRequest && $request.url) ? $request.url : "";
    let reqHeaders = Object.assign({}, ($request && $request.headers) || {});

    // 2.1 XÓA HEADER CACHE 304 CHO REVENUECAT & FIREBASE REMOTE CONFIG
    if (reqUrl.includes("revenuecat.com") || reqUrl.includes("firebaseremoteconfig")) {
        delete reqHeaders["If-None-Match"];
        delete reqHeaders["if-none-match"];
        delete reqHeaders["If-Modified-Since"];
        delete reqHeaders["if-modified-since"];
        delete reqHeaders["X-RevenueCat-ETag"];
        delete reqHeaders["x-revenuecat-etag"];
        delete reqHeaders["ETag"];
        delete reqHeaders["etag"];
        $done({ headers: reqHeaders });
        return;
    }

    // 2.2 BỘ CHỌN FILTER QUA TIỂU SỬ & CẬP NHẬT PROFILE GOLD
    if (reqUrl.includes("changeProfileInfo")) {
        if (hasRequest && $request.body && typeof $persistentStore !== "undefined") {
            try {
                let bodyText = typeof $request.body === "string" ? $request.body : "";
                if (!bodyText && typeof TextDecoder !== "undefined") {
                    bodyText = new TextDecoder("utf-8").decode($request.body);
                }
                const bodyObj = JSON.parse(bodyText || "{}");
                const dataNode = (bodyObj && bodyObj.data && typeof bodyObj.data === "object") ? bodyObj.data : bodyObj;
                const bioText = String(dataNode.bio || dataNode.status || dataNode.about || "").trim();
                if (bioText === "0" || bioText.toLowerCase() === "off") {
                    $persistentStore.write("", SELECTED_FILTER_KEY);
                } else if (BIO_NUMBER_TO_FILTER[bioText]) {
                    $persistentStore.write(BIO_NUMBER_TO_FILTER[bioText], SELECTED_FILTER_KEY);
                } else if (/^(stk_|pb_|frame_|khung_|photobooth_|hom_nay_)/i.test(bioText)) {
                    $persistentStore.write(bioText, SELECTED_FILTER_KEY);
                }
            } catch (_) {}
        }
        $done({
            response: {
                status: 200,
                headers: { "Content-Type": "application/json; charset=utf-8" },
                body: JSON.stringify({
                    "data": { "badge": "locket_gold", "badge_tier": "gold", "is_gold": true, "success": true },
                    "result": { "badge": "locket_gold", "badge_tier": "gold", "is_gold": true, "success": true }
                })
            }
        });
        return;
    }

    // 2.3 DANH SÁCH BỘ LỌC CHO LOCKET (getFilters / createFilter)
    if (reqUrl.includes("getFilters") || reqUrl.includes("createFilter")) {
        const filterList = (CUSTOM_CAMERA_FILTER_CONFIG && (CUSTOM_CAMERA_FILTER_CONFIG.filters || CUSTOM_CAMERA_FILTER_CONFIG.picker_filters)) || [];
        $done({
            response: {
                status: 200,
                headers: {
                    "Content-Type": "application/json; charset=utf-8",
                    "Access-Control-Allow-Origin": "*"
                },
                body: JSON.stringify({
                    "result": { "data": { "filters": filterList }, "status": 200 },
                    "data": { "filters": filterList },
                    "status": 200
                })
            }
        });
        return;
    }

    $done({});
})();
