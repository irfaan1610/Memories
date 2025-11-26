package com.example.memories;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class MemoriesApplication {

    public static void main(String[] args) {
        SpringApplication.run(MemoriesApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(StoryRepository repo) {
        return args -> {
        	// Predefined stories (no user ID)
            repo.save(new Story("Sunset at Beach", "Witnessed a beautiful sunset.", 12.9279, 80.2496, "sunset,beach"));
            repo.save(new Story("Rainy Walk", "Enjoyed walking in the rain.", 13.0827, 80.2707, "rain,nature"));
            repo.save(new Story("City Lights", "The city at night is mesmerizing.", 12.9716, 77.5946, "night,city"));
            repo.save(new Story("Tea in Hills", "Best tea in Ooty hills.", 11.4064, 76.6932, "tea,hills"));
            repo.save(new Story("Bike Ride", "A thrilling bike ride.", 12.2958, 76.6394, "adventure,ride"));
            repo.save(new Story("Train Travel", "Peaceful train journey.", 10.7905, 78.7047, "train,travel"));
            repo.save(new Story("Forest Camp", "Camping in the woods.", 11.2588, 75.7804, "camp,forest"));
            repo.save(new Story("River Dip", "Relaxing river bath.", 9.9252, 78.1198, "river,relax"));
            repo.save(new Story("Market Buzz", "Busy local market.", 17.3850, 78.4867, "market,local"));
            repo.save(new Story("Hill View", "Peaceful hill station.", 15.3173, 75.7139, "hill,view"));
            repo.save(new Story("Morning Jog", "Jog in the park.", 19.0760, 72.8777, "fitness,park"));
            repo.save(new Story("Historic Fort", "Visited a historic fort.", 21.1458, 79.0882, "history,fort"));
            repo.save(new Story("Desert Drive", "Jeep safari in desert.", 26.9124, 75.7873, "desert,safari"));
            repo.save(new Story("Zoo Trip", "Day at the zoo.", 28.7041, 77.1025, "animals,zoo"));
            repo.save(new Story("Coffee Date", "Coffee at local café.", 18.5204, 73.8567, "coffee,hangout"));
            repo.save(new Story("Book Fair", "Bought great books.", 23.0225, 72.5714, "books,reading"));
            repo.save(new Story("Temple Visit", "Visited ancient temple.", 24.5854, 73.7125, "temple,culture"));
            repo.save(new Story("Boat Ride", "Calm boat trip.", 9.9312, 76.2673, "boat,water"));
            repo.save(new Story("School Reunion", "Met old friends.", 13.0674, 80.2376, "reunion,school"));
            repo.save(new Story("Fishing Day", "Caught a big fish.", 15.2993, 74.1240, "fishing,fun"));
            repo.save(new Story("Carnival", "Local carnival fun.", 27.1767, 78.0081, "funfair,festival"));
            repo.save(new Story("Movie Night", "Watched a thriller.", 19.2183, 72.9781, "movie,thriller"));
            repo.save(new Story("Mountain Climb", "Tough but worth it.", 34.1526, 77.5771, "trek,mountain"));
            repo.save(new Story("Snowfall", "Snow everywhere.", 32.7266, 74.8570, "snow,winter"));
            repo.save(new Story("Food Street", "Delicious street food.", 12.2958, 76.6394, "food,street"));
            repo.save(new Story("Sunrise Hike", "Early morning hike.", 11.9416, 79.8083, "sunrise,hike"));
            repo.save(new Story("Music Night", "Live concert experience.", 28.4595, 77.0266, "music,concert"));
            repo.save(new Story("Lake Picnic", "Chilled by the lake.", 16.5062, 80.6480, "lake,picnic"));
            repo.save(new Story("Rain Dance", "Fun in monsoon.", 22.7196, 75.8577, "dance,rain"));
            repo.save(new Story("Art Gallery", "Local art exhibit.", 19.9975, 73.7898, "art,exhibit"));
            repo.save(new Story("Kite Flying", "Sky full of colors.", 22.3072, 73.1812, "kite,festival"));
            repo.save(new Story("Village Visit", "Life in village.", 26.9124, 75.7873, "village,visit"));
            repo.save(new Story("Night Camp", "Stars above.", 14.1670, 77.3766, "camp,night"));
            repo.save(new Story("Rock Concert", "Loud and fun.", 18.1124, 83.3956, "rock,concert"));
            repo.save(new Story("Sunset Point", "View to remember.", 25.4358, 81.8463, "sunset,view"));
            repo.save(new Story("River Trek", "Walked upstream.", 28.4089, 77.3178, "trek,river"));
            repo.save(new Story("Balloon Ride", "City from the sky.", 25.3176, 82.9739, "balloon,adventure"));
            repo.save(new Story("Island Visit", "Peaceful island.", 10.8505, 76.2711, "island,explore"));
            repo.save(new Story("Skating Fun", "Tried roller skating.", 22.5726, 88.3639, "sports,skate"));
            repo.save(new Story("Museum Day", "History uncovered.", 13.0827, 80.2707, "museum,learn"));
            repo.save(new Story("Bike Challenge", "Won 2nd place.", 11.1271, 78.6569, "bike,race"));
            repo.save(new Story("Horse Ride", "Felt royal.", 24.5854, 73.7125, "horse,ride"));
            repo.save(new Story("Photography Trip", "Nature shots.", 20.2961, 85.8245, "photo,nature"));
            repo.save(new Story("Food Festival", "Ate everything.", 23.3441, 85.3096, "festival,food"));
            repo.save(new Story("Train Station", "Late night wait.", 25.5941, 85.1376, "train,wait"));
            repo.save(new Story("College Fest", "Met future stars.", 30.7333, 76.7794, "college,event"));
            repo.save(new Story("Rainy Drive", "Slippery but fun.", 28.9845, 77.7064, "drive,rain"));
            repo.save(new Story("Paris Picnic", "Eiffel Tower view and baguettes.", 48.8584, 2.2945, "picnic,paris"));
            repo.save(new Story("Tokyo Rush", "Fast-paced metro life in Tokyo.", 35.6895, 139.6917, "city,fastlife"));
            repo.save(new Story("Alaskan Hike", "Hiked through snow-capped peaks.", 61.2181, -149.9003, "hike,snow"));
            repo.save(new Story("New York Marathon", "Ran the NYC marathon.", 40.7128, -74.0060, "sports,city"));
            repo.save(new Story("Sahara Trek", "Survived desert heat in Morocco.", 25.2843, -13.6400, "desert,adventure"));
            repo.save(new Story("Niagara Mist", "Got soaked near the falls.", 43.0962, -79.0377, "waterfall,fun"));
            repo.save(new Story("Sydney Opera", "Live music at the opera house.", -33.8568, 151.2153, "music,culture"));
            repo.save(new Story("Amazon Canoe", "Navigated through the rainforest.", -3.4653, -62.2159, "nature,explore"));
            repo.save(new Story("Swiss Alps", "Snowboarding with a view.", 46.8182, 8.2275, "snow,sports"));
            repo.save(new Story("Cape Town Sunset", "Table Mountain glow.", -33.9249, 18.4241, "sunset,africa"));
            repo.save(new Story("Great Wall Climb", "Steps that never end.", 40.4319, 116.5704, "history,china"));
            repo.save(new Story("Barcelona Streets", "Street art and tapas.", 41.3851, 2.1734, "art,food"));
            repo.save(new Story("Canadian Lakes", "Crystal blue water in Banff.", 51.4968, -115.9281, "lake,canada"));
            repo.save(new Story("Rome Ruins", "Wandered ancient history.", 41.9028, 12.4964, "history,rome"));
            repo.save(new Story("Dubai Skyscrapers", "Tallest towers and shining lights.", 25.2048, 55.2708, "city,modern"));
            repo.save(new Story("Rio Carnival", "Danced through color and culture.", -22.9068, -43.1729, "festival,brazil"));
            repo.save(new Story("Patagonian Trail", "Windswept mountains in Chile.", -50.9423, -73.4068, "hiking,remote"));
            repo.save(new Story("Berlin Wall", "Saw what history left behind.", 52.5200, 13.4050, "history,germany"));
            repo.save(new Story("Cairo Streets", "Buzzing streets and pyramids nearby.", 30.0444, 31.2357, "city,egypt"));
            repo.save(new Story("Auckland Port", "Sunset cruise in New Zealand.", -36.8485, 174.7633, "boat,sunset"));
            repo.save(new Story("Istanbul Bazaars", "Colors, spices and bargaining.", 41.0082, 28.9784, "market,turkey"));
            repo.save(new Story("Prague Bridges", "Charming rivers and gothic towers.", 50.0755, 14.4378, "architecture,europe"));
            repo.save(new Story("Seoul Tech", "Futuristic cafes and K-pop vibes.", 37.5665, 126.9780, "city,tech"));
            repo.save(new Story("Bangkok Boats", "Floating market and delicious eats.", 13.7563, 100.5018, "food,river"));
            repo.save(new Story("Reykjavik Lights", "Northern lights lit up the sky.", 64.1466, -21.9426, "aurora,iceland"));
            repo.save(new Story("Machu Picchu Hike", "Explored the Inca ruins in Peru.", -13.1631, -72.5450, "history,hike"));
            repo.save(new Story("Lisbon Tram", "Rode through the colorful streets.", 38.7169, -9.1399, "tram,city"));
            repo.save(new Story("Venice Gondola", "Glided along romantic canals.", 45.4408, 12.3155, "canal,italy"));
            repo.save(new Story("Jerusalem Heritage", "Visited holy sites.", 31.7683, 35.2137, "faith,history"));
            repo.save(new Story("Petra Discovery", "Walked through rose-colored stone.", 30.3285, 35.4444, "adventure,jordan"));
            repo.save(new Story("Havana Vibes", "Old cars and live salsa.", 23.1136, -82.3666, "music,cuba"));
            repo.save(new Story("Athens Agora", "History around every corner.", 37.9838, 23.7275, "ruins,greece"));
            repo.save(new Story("Lima Coast", "Sunset by the cliffs.", -12.0464, -77.0428, "cliff,peru"));
            repo.save(new Story("Buenos Aires Tango", "Danced the night away.", -34.6037, -58.3816, "dance,argentina"));
            repo.save(new Story("Oslo Fjord", "Boat trip through Norwegian waters.", 59.9139, 10.7522, "fjord,norway"));
            repo.save(new Story("Zanzibar Sands", "White beach and turquoise water.", -6.1659, 39.2026, "beach,africa"));
            repo.save(new Story("Dubai Desert", "4x4 dune bashing.", 25.276987, 55.296249, "desert,thrill"));
            repo.save(new Story("Mexico City Plaza", "Cultural heartbeat of Mexico.", 19.4326, -99.1332, "culture,mexico"));
            repo.save(new Story("Helsinki Sauna", "Traditional hot-cold therapy.", 60.1695, 24.9354, "sauna,finland"));
            repo.save(new Story("Budapest Baths", "Thermal relaxation.", 47.4979, 19.0402, "spa,hungary"));
            repo.save(new Story("Tajik Mountains", "Stark, beautiful wilderness.", 38.8610, 71.2761, "mountains,remote"));
            repo.save(new Story("Moscow Lights", "Red Square lit up at night.", 55.7558, 37.6173, "city,night"));
            repo.save(new Story("Doha Skyline", "Modern towers meet desert.", 25.276987, 51.5200, "skyline,qatar"));
            repo.save(new Story("Casablanca Coast", "Mediterranean charm.", 33.5731, -7.5898, "coast,morocco"));
            repo.save(new Story("Antarctic Ice", "Research base tour.", -75.250973, -0.071389, "ice,extreme"));
            // ...keep all your other repo.save(...) calls exactly as you already had them...
        };
    }
}

