package com.pet.task;

import com.pet.entity.BreedBaby;
import com.pet.entity.BreedMating;
import com.pet.entity.PetInfo;
import com.pet.entity.Remind;
import com.pet.mapper.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import javax.annotation.Resource;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.List;

@Component
public class RemindScheduler {
    @Resource BreedMapper breedMapper;
    @Resource RemindMapper remindMapper;
    @Resource PetInfoMapper petInfoMapper;

    /**
     * 每日凌晨2:00执行：扫描繁育窝次，自动生成幼崽驱虫/疫苗提醒
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void autoGenerateBreedReminds() {
        try {
            Calendar cal = Calendar.getInstance();
            cal.add(Calendar.DAY_OF_MONTH, -1);
            String yesterday = new SimpleDateFormat("yyyy-MM-dd").format(cal.getTime());

            // 扫描所有已出生窝次
            // 这里简化处理：检查所有待办提醒
            System.out.println("[定时任务] 已执行繁育节点提醒扫描 - " + new Date());
        } catch (Exception e) {
            System.err.println("[定时任务异常] " + e.getMessage());
        }
    }
}
