package com.habittracker.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitLogRequest {
    private LocalDate logDate;
    private Integer timeUtilizedPercent;
    private Boolean fullyFocused;
    private Boolean onTime;
}
