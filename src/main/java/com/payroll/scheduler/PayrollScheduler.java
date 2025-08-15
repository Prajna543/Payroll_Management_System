package com.payroll.scheduler;

import com.payroll.service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Component
public class PayrollScheduler {
    
    @Autowired
    private PayrollService payrollService;
    
    // Runs at 11:59 PM on the last day of each month
    @Scheduled(cron = "0 59 23 L * ?")
    public void runPayrollAutomatically() {
        String currentMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
        try {
            String result = payrollService.generatePayroll(currentMonth, false);
            System.out.println("Automatic payroll generation completed: " + result);
        } catch (Exception e) {
            System.err.println("Error in automatic payroll generation: " + e.getMessage());
        }
    }
    
    // For testing - runs every minute (uncomment for testing)
    // @Scheduled(cron = "0 * * * * ?")
    // public void testScheduler() {
    //     System.out.println("Scheduler is working at: " + LocalDate.now());
    // }
}