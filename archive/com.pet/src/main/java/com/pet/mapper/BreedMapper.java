package com.pet.mapper;

import com.pet.entity.BreedMating;
import com.pet.entity.BreedBaby;
import com.pet.entity.BreedSell;
import org.apache.ibatis.annotations.*;
import java.util.List;

public interface BreedMapper {

    // ========== 繁育窝次 ==========
    @Insert("INSERT INTO breed_mating(user_openid,male_pet_id,female_pet_id,mate_date,expect_date,status,remark) VALUES(#{userOpenid},#{malePetId},#{femalePetId},#{mateDate},#{expectDate},0,#{remark})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int createMating(BreedMating m);

    @Select("SELECT * FROM breed_mating WHERE user_openid=#{openid} ORDER BY id DESC")
    List<BreedMating> listMating(String openid);

    @Select("SELECT * FROM breed_mating WHERE id=#{id}")
    BreedMating getMating(Integer id);

    @Update("UPDATE breed_mating SET actual_date=#{actualDate},total_count=#{totalCount},alive_count=#{aliveCount},status=2 WHERE id=#{id}")
    int confirmBirth(BreedMating m);

    // ========== 幼崽 ==========
    @Insert("INSERT INTO breed_baby(mating_id,user_openid,name,gender,color,weight,birth_date,sell_status,note) VALUES(#{matingId},#{userOpenid},#{name},#{gender},#{color},#{weight},#{birthDate},#{sellStatus},#{note})")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertBaby(BreedBaby b);

    @Insert("INSERT INTO breed_baby(mating_id,user_openid,name,gender,color,weight,birth_date,sell_status) VALUES(#{matingId},#{userOpenid},#{name},#{gender},#{color},#{weight},#{birthDate},0)")
    @Options(useGeneratedKeys = true, keyProperty = "id")
    int insertBatchBaby(BreedBaby b);

    @Select("SELECT * FROM breed_baby WHERE mating_id=#{matingId} ORDER BY id")
    List<BreedBaby> listBabyByMating(Integer matingId);

    @Select("SELECT * FROM breed_baby WHERE id=#{id}")
    BreedBaby getBaby(Integer id);

    @Update("UPDATE breed_baby SET name=#{name},gender=#{gender},color=#{color},weight=#{weight},note=#{note},sell_status=#{sellStatus} WHERE id=#{id}")
    int updateBaby(BreedBaby b);

    // ========== 销售记录 ==========
    @Insert("INSERT INTO breed_sell(baby_id,buyer_name,buyer_phone,price,sell_date,remark) VALUES(#{babyId},#{buyerName},#{buyerPhone},#{price},#{sellDate},#{remark})")
    int insertSell(BreedSell s);

    @Select("SELECT * FROM breed_sell WHERE baby_id=#{babyId}")
    BreedSell getSellByBaby(Integer babyId);
}
