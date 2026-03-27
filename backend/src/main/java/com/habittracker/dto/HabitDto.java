package com.habittracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitDto {
    private String name;
    private String reminderTime;
    private Integer windowDuration;
}
