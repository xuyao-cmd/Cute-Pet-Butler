package com.pet.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.util.*;

@RestController
@RequestMapping("/ai")
public class AiController {

    @Value("${baidu.ai.api-key}")
    private String apiKey;

    @Value("${baidu.ai.secret-key}")
    private String secretKey;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final String TOKEN_URL = "https://aip.baidubce.com/oauth/2.0/token";
    private static final String ANIMAL_URL = "https://aip.baidubce.com/rest/2.0/image-classify/v1/animal";

    // 百度AI返回的品种名 -> {品种简称, 类型, 毛色}
    private static final Map<String, String[]> BREED_MAP = new LinkedHashMap<>();
    static {
        // 狗
        BREED_MAP.put("金毛", new String[]{"金毛", "狗", "金黄色"});
        BREED_MAP.put("泰迪", new String[]{"泰迪", "狗", "棕色"});
        BREED_MAP.put("贵宾", new String[]{"泰迪", "狗", "棕色"});
        BREED_MAP.put("柯基", new String[]{"柯基", "狗", "黄白"});
        BREED_MAP.put("哈士奇", new String[]{"哈士奇", "狗", "黑白"});
        BREED_MAP.put("萨摩耶", new String[]{"萨摩耶", "狗", "白色"});
        BREED_MAP.put("柴犬", new String[]{"柴犬", "狗", "黄褐色"});
        BREED_MAP.put("拉布拉多", new String[]{"拉布拉多", "狗", "黄色"});
        BREED_MAP.put("德国牧羊犬", new String[]{"德牧", "狗", "黑褐"});
        BREED_MAP.put("博美", new String[]{"博美", "狗", "白色"});
        BREED_MAP.put("吉娃娃", new String[]{"吉娃娃", "狗", "棕色"});
        BREED_MAP.put("比熊", new String[]{"比熊", "狗", "白色"});
        BREED_MAP.put("边境牧羊犬", new String[]{"边牧", "狗", "黑白"});
        BREED_MAP.put("阿拉斯加", new String[]{"阿拉斯加", "狗", "黑白"});
        BREED_MAP.put("雪纳瑞", new String[]{"雪纳瑞", "狗", "银灰"});
        BREED_MAP.put("法斗", new String[]{"法斗", "狗", "白色"});
        BREED_MAP.put("巴哥", new String[]{"巴哥", "狗", "黄褐色"});
        // 猫
        BREED_MAP.put("英国短毛猫", new String[]{"英短", "猫", "蓝灰色"});
        BREED_MAP.put("布偶猫", new String[]{"布偶", "猫", "白色"});
        BREED_MAP.put("暹罗猫", new String[]{"暹罗", "猫", "重点色"});
        BREED_MAP.put("美国短毛猫", new String[]{"美短", "猫", "银灰色"});
        BREED_MAP.put("波斯猫", new String[]{"波斯猫", "猫", "白色"});
        BREED_MAP.put("橘猫", new String[]{"橘猫", "猫", "橘色"});
        BREED_MAP.put("中华田园猫", new String[]{"田园猫", "猫", "杂色"});
        BREED_MAP.put("加菲猫", new String[]{"加菲", "猫", "橘色"});
        BREED_MAP.put("折耳猫", new String[]{"折耳猫", "猫", "灰色"});
        BREED_MAP.put("无毛猫", new String[]{"无毛猫", "猫", "肉色"});
        BREED_MAP.put("缅因猫", new String[]{"缅因猫", "猫", "棕色"});
    }

    /**
     * AI 宠物品种识别 - 接入百度AI动物识别API
     * 支持两种方式：1) 直接上传文件(file)  2) 传入已上传的图片URL(imageUrl)
     */
    @PostMapping("/recognize")
    public Map<String, Object> recognize(
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "imageUrl", required = false) String imageUrl) {
        Map<String, Object> result = new HashMap<>();
        result.put("breed", "");
        result.put("type", "");
        result.put("color", "");
        result.put("confidence", 0);
        result.put("isPet", true);  // 默认是宠物

        byte[] imageBytes = null;
        try {
            if (file != null && !file.isEmpty()) {
                imageBytes = file.getBytes();
            } else if (imageUrl != null && !imageUrl.isEmpty()) {
                int lastSlash = imageUrl.lastIndexOf('/');
                String fileName = lastSlash >= 0 ? imageUrl.substring(lastSlash + 1) : imageUrl;
                String home = System.getProperty("user.home");
                File localFile = new File(home, "pet-uploads" + File.separator + "avatars" + File.separator + fileName);
                if (localFile.exists()) {
                    imageBytes = Files.readAllBytes(localFile.toPath());
                    System.out.println("[AI识别] 从本地文件读取: " + localFile.getAbsolutePath());
                } else {
                    System.err.println("[AI识别] 本地文件不存在: " + localFile.getAbsolutePath());
                }
            }
        } catch (Exception e) {
            System.err.println("[AI识别] 读取图片异常: " + e.getMessage());
            e.printStackTrace();
        }

        if (imageBytes == null || imageBytes.length == 0) {
            return result;
        }

        try {
            // 步骤1：获取百度AI access_token
            String accessToken = getAccessToken();
            if (accessToken == null) {
                System.err.println("[AI识别] 获取access_token失败");
                return result;
            }

            // 步骤2：图片转Base64
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);

            // 步骤3：调用百度AI动物识别接口
            String url = ANIMAL_URL + "?access_token=" + accessToken;
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("image", base64Image);

            HttpEntity<MultiValueMap<String, String>> requestEntity = new HttpEntity<>(body, headers);
            Map<?, ?> response = restTemplate.postForObject(url, requestEntity, Map.class);

            // 步骤4：解析识别结果
            if (response != null) {
                Object resultObj = response.get("result");
                if (resultObj instanceof List) {
                    List<?> results = (List<?>) resultObj;
                    if (!results.isEmpty()) {
                        Map<?, ?> topResult = (Map<?, ?>) results.get(0);
                        String rawName = (String) topResult.get("name");
                        double score = Double.parseDouble((String) topResult.get("score"));

                        // 映射到我们的品种库
                        String[] mapped = mapBreed(rawName);
                        result.put("breed", mapped[0]);
                        result.put("type", mapped[1]);
                        result.put("color", mapped[2]);
                        result.put("isPet", "true".equals(mapped[3]));
                        result.put("confidence", Math.round(score * 10000) / 100.0);
                        result.put("rawName", rawName);

                        System.out.println("[AI识别] 识别结果: " + rawName + " -> " + mapped[0]
                                + "(" + mapped[1] + ", " + mapped[2] + ") 置信度: " + score);
                    } else {
                        System.out.println("[AI识别] 未识别到动物");
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("[AI识别] 异常: " + e.getMessage());
            e.printStackTrace();
        }

        return result;
    }

    /**
     * 获取百度AI access_token（有效期30天，可缓存优化）
     */
    private String getAccessToken() {
        try {
            String url = TOKEN_URL + "?grant_type=client_credentials"
                    + "&client_id=" + apiKey
                    + "&client_secret=" + secretKey;

            Map<?, ?> response = restTemplate.postForObject(url, null, Map.class);

            if (response != null && response.get("access_token") != null) {
                return (String) response.get("access_token");
            }
        } catch (Exception e) {
            System.err.println("[AI识别] 获取token异常: " + e.getMessage());
        }
        return null;
    }

    /**
     * 将百度AI返回的原始品种名映射为我们的简称/类型/毛色/isPet
     * 返回: [简称, 类型, 毛色, isPet("true"/"false")]
     */
    private String[] mapBreed(String rawName) {
        if (rawName == null) return new String[]{"未知", "未知", "", "false"};

        for (Map.Entry<String, String[]> entry : BREED_MAP.entrySet()) {
            if (rawName.contains(entry.getKey())) {
                String[] val = entry.getValue();
                return new String[]{val[0], val[1], val[2], "true"};
            }
        }

        // 兜底：有"猫"字就是猫，否则检查是否是已知犬类
        if (rawName.contains("猫")) {
            return new String[]{rawName, "猫", "", "true"};
        }

        // 检查是否包含已知犬类关键词（如"牧羊犬""犬"等不在我们预定义列表中的）
        if (rawName.contains("犬") || rawName.contains("狗")) {
            return new String[]{rawName, "狗", "", "true"};
        }

        // 非猫非狗 -> 标记为非宠物，返回原始名称供前端提示
        return new String[]{rawName, "", "", "false"};
    }
}
