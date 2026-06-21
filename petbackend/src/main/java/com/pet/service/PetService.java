package com.pet.service;

import com.pet.entity.*;
import com.pet.mapper.*;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;

@Service
public class PetService {

    @Resource private UserMapper userMapper;
    @Resource private PetMapper petMapper;
    @Resource private HealthRecordMapper healthRecordMapper;
    @Resource private FeedPlanMapper feedPlanMapper;
    @Resource private CostRecordMapper costRecordMapper;
    @Resource private ReminderMapper reminderMapper;

    // ========== 用户 ==========
    public User login(User user) { return userMapper.login(user); }

    public int register(User user) {
        User exist = userMapper.findByUsername(user.getUsername());
        if (exist != null) return -1;
        return userMapper.register(user);
    }

    public User findUser(Integer id) { return userMapper.findById(id); }

    // ========== 宠物 CRUD ==========
    public int addPet(Pet pet) { return petMapper.addPet(pet); }
    public int updatePet(Pet pet) { return petMapper.updatePet(pet); }
    public int deletePet(Integer id) { return petMapper.deletePet(id); }
    public List<Pet> getPetList(Integer userId) { return petMapper.getList(userId); }
    public Pet getPet(Integer id) { return petMapper.getById(id); }

    // ========== 健康记录 CRUD ==========
    public int addHealth(HealthRecord r) { return healthRecordMapper.add(r); }
    public int deleteHealth(Integer id) { return healthRecordMapper.delete(id); }
    public List<HealthRecord> getHealthListByPet(Integer petId) { return healthRecordMapper.listByPetId(petId); }
    public List<HealthRecord> getHealthListByUser(Integer userId) { return healthRecordMapper.listByUserId(userId); }

    // ========== 喂养计划 CRUD ==========
    public int addFeedPlan(FeedPlan p) { return feedPlanMapper.add(p); }
    public int deleteFeedPlan(Integer id) { return feedPlanMapper.delete(id); }
    public List<FeedPlan> getFeedPlanListByPet(Integer petId) { return feedPlanMapper.listByPetId(petId); }
    public List<FeedPlan> getFeedPlanListByUser(Integer userId) { return feedPlanMapper.listByUserId(userId); }

    // ========== 消费记录 CRUD ==========
    public int addCost(CostRecord c) { return costRecordMapper.add(c); }
    public int deleteCost(Integer id) { return costRecordMapper.delete(id); }
    public List<CostRecord> getCostList(Integer userId) { return costRecordMapper.listByUserId(userId); }

    // ========== 提醒 CRUD ==========
    public int addReminder(Reminder r) { return reminderMapper.add(r); }
    public int updateReminderStatus(Integer id, String status) { return reminderMapper.updateStatus(id, status); }
    public int deleteReminder(Integer id) { return reminderMapper.delete(id); }
    public List<Reminder> getReminderList(Integer userId) { return reminderMapper.listByUserId(userId); }
}
