package org.example.dropbox.service;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAmount;

@Service
@Slf4j
public class RateLimitter {

    public static int count = 0;
    public static int maxCount = 2;

    public static int maxTimeDifference = 20; // seconds

    public LocalDateTime bootUpTime = LocalDateTime.now();

    @PostConstruct
    public void inti() {
//        bootUpTime = LocalDateTime.now();
    }

    public boolean setRate() {
        LocalDateTime currWindow = LocalDateTime.now();
        long diff = currWindow.toEpochSecond(ZoneOffset.UTC)-bootUpTime.toEpochSecond(ZoneOffset.UTC);
        if (diff >= maxTimeDifference) {
            count = 0;
            bootUpTime = LocalDateTime.now();
        }
        if (count == 0) bootUpTime = LocalDateTime.now();
        count++;
        if (count > maxCount) return true;
        return false;
    }

    public void resetMechanism() {
        LocalDateTime currTime = LocalDateTime.now();
        int difference = Math.abs(currTime.getSecond()-bootUpTime.getSecond());
        if (difference >= maxTimeDifference) {
            count = 0;

        }
    }

    // 10 s -> f r, cnt -> 1
    // 10 to 30, window
    // req at 11 -> cnt -> 2
    // cnt inc till 30s once 30s over, reset the cnt

}
