package com.habittracker.service;

import com.habittracker.model.Habit;
import com.habittracker.repository.HabitRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AiSuggestionService {

    @Value("${hf.api.key}")
    private String hfApiKey;

    @Value("${hf.api.url}")
    private String hfApiUrl;

    private final HabitRepository habitRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public AiSuggestionService(HabitRepository habitRepository) {
        this.habitRepository = habitRepository;
    }

    public String getPersonalizedSuggestions(Long userId) {
        List<Habit> habits = habitRepository.findByUserId(userId);
        
        if (habits.isEmpty()) {
            return "You don't have any habits yet. Start by creating a few daily goals!";
        }

        // Gather habit data for prompt
        String habitData = habits.stream()
            .map(h -> String.format("- %s: Streak is %d days. Missed %d consecutive days.", 
                    h.getName(), h.getCurrentStreak(), h.getMissedDaysCounter()))
            .collect(Collectors.joining("\n"));

        String prompt = "<s>[INST] You are an encouraging AI habit coach. Analyze the following user habits:\n"
                + habitData + "\n"
                + "Provide 2 or 3 short, actionable, and highly encouraging suggestions to help them improve consistency or congratulate them on their streaks. Keep it under 50 words. [/INST]";

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(hfApiKey);

            // Hugging Face API Request Body
            String requestBody = "{\n" +
                    "  \"inputs\": \"" + prompt.replace("\"", "\\\"").replace("\n", "\\n") + "\",\n" +
                    "  \"parameters\": {\"max_new_tokens\": 100, \"temperature\": 0.7}\n" +
                    "}";

            HttpEntity<String> request = new HttpEntity<>(requestBody, headers);
            // HF text-generation returns an array of objects
            ResponseEntity<List<Map<String, Object>>> responseEntity = restTemplate.exchange(
                    hfApiUrl,
                    HttpMethod.POST,
                    request,
                    new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            List<Map<String, Object>> response = responseEntity.getBody();
            
            if (response != null && !response.isEmpty()) {
                String generatedText = (String) response.get(0).get("generated_text");
                // Remove the initial prompt from the output if the model repeats it
                if (generatedText != null && generatedText.contains("[/INST]")) {
                    generatedText = generatedText.substring(generatedText.lastIndexOf("[/INST]") + 7).trim();
                }
                return generatedText;
            }
            return "Keep going! Consistency is key. (AI Response parsing failed temporarily)";

        } catch (Exception e) {
            System.err.println("Error calling Hugging Face API: " + e.getMessage());
            return "Stay focused! Make sure you don't break the streak. (AI Service currently unavailable)";
        }
    }
}
