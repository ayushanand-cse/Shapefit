#!/usr/bin/env python3
"""
ShapeFit - Python Recommendation & Recalculation Engine Backend
Designed for IT Professionals with varied diets & dynamic desk schedules.
"""

import http.server
import socketserver
import json
import urllib.parse
import os

PORT = 5000

class ShapeFitHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Allow CORS for local & remote deployment development
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200, "ok")
        self.end_headers()

    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length) if content_length > 0 else b'{}'
        
        try:
            payload = json.loads(post_data.decode('utf-8'))
        except Exception:
            payload = {}

        if self.path == '/api/profile':
            response_data = self.process_user_profile(payload)
            self.send_json_response(response_data)
        elif self.path == '/api/recommend_exercises':
            response_data = self.generate_ai_exercise_recommendations(payload)
            self.send_json_response(response_data)
        elif self.path == '/api/recalculate':
            response_data = self.recalculate_missed_exercises(payload)
            self.send_json_response(response_data)
        else:
            self.send_error(404, "Endpoint not found")

    def send_json_response(self, data):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(data, indent=2).encode('utf-8'))

    def process_user_profile(self, data):
        diet = data.get('dietPreference', 'egg_veg')
        time_available = data.get('availableTimeMins', 30)
        desk_hours = data.get('deskSittingHours', 8)
        routine_desc = data.get('routineDescription', '')
        
        diet_recommendations = {
            'egg_veg': {
                'title': 'Eggitarian + Indian Vegetarian',
                'calories': 2100,
                'protein_g': 110,
                'carbs_g': 220,
                'fats_g': 60,
                'key_foods': ['Boiled Eggs / Omelet', 'Paneer Tikka', 'Moong Dal & Sprouted Chana', 'Brown Rice / Multigrain Roti', 'Greek Yogurt / Curd'],
                'desk_snack': '2 Boiled Egg Whites + Roasted Makhana'
            },
            'pure_veg': {
                'title': 'Pure Indian Vegetarian',
                'calories': 2000,
                'protein_g': 95,
                'carbs_g': 240,
                'fats_g': 55,
                'key_foods': ['Paneer Bhurji / Gravy', 'Rajma & Chole Curry', 'Soy Chunks Pulao', 'Sprouted Moong Salad', 'Buttermilk / Lassi'],
                'desk_snack': 'Roasted Chana + Almonds & Walnut Mix'
            },
            'non_veg': {
                'title': 'Non-Veg + Indian Veg',
                'calories': 2200,
                'protein_g': 130,
                'carbs_g': 200,
                'fats_g': 65,
                'key_foods': ['Grilled Chicken Curry', 'Fish Roast / Curry', 'Boiled Eggs', 'Dal Tadka & Sabzi', 'Salad with Cucumber & Tomato'],
                'desk_snack': 'Chicken Tikka Roll / Protein Shake'
            }
        }.get(diet, {})

        return {
            'status': 'success',
            'user': data.get('name', 'IT Professional'),
            'diet_plan': diet_recommendations,
            'received_routine': routine_desc
        }

    def generate_ai_exercise_recommendations(self, data):
        goal = data.get('goal', 'lean_athletic')
        fitness_level = data.get('level', 'intermediate')
        available_time = data.get('availableTimeMins', 30)
        desk_hours = data.get('deskSittingHours', 8)

        exercise_database = {
            'lean_athletic': [
                {'name': 'Bodyweight Push-ups / Incline Press', 'category': 'Upper Body', 'sets': 3, 'reps': '12-15 reps', 'icon': 'fa-dumbbell', 'reason': 'Builds chest & shoulder stability for coding posture.'},
                {'name': 'Desk-Supported Mountain Climbers', 'category': 'Cardio & Core', 'sets': 3, 'reps': '45 secs', 'icon': 'fa-running', 'reason': 'High calorie burn without joint stress after sitting.'},
                {'name': 'Plank to Face Pull Stretch', 'category': 'Core & Posture', 'sets': 3, 'reps': '60 secs holding', 'icon': 'fa-shield-alt', 'reason': 'Strengthens abdominal wall & reverses forward-head slouch.'},
                {'name': 'Glute Bridges (Chair/Floor)', 'category': 'Lower Body', 'sets': 3, 'reps': '15 reps', 'icon': 'fa-bolt', 'reason': 'Activates dormant glutes caused by prolonged sitting.'}
            ],
            'muscle_gain': [
                {'name': 'Dumbbell / Backpack Overhead Press', 'category': 'Shoulders', 'sets': 4, 'reps': '10-12 reps', 'icon': 'fa-dumbbell', 'reason': 'Builds broad shoulders & improves spinal alignment.'},
                {'name': 'Bent-over Resistance Pulls', 'category': 'Upper Back', 'sets': 4, 'reps': '12 reps', 'icon': 'fa-arrow-up', 'reason': 'Strengthens rhomboids to eliminate slouching at your desk.'},
                {'name': 'Bulgarian Split Squats', 'category': 'Legs & Core', 'sets': 3, 'reps': '10 reps/leg', 'icon': 'fa-male', 'reason': 'Opens tight hip flexors and builds leg power.'},
                {'name': 'Decline Chair Push-ups', 'category': 'Upper Chest', 'sets': 3, 'reps': '12 reps', 'icon': 'fa-fire', 'reason': 'Targets upper chest and shoulder endurance.'}
            ],
            'endurance_mobility': [
                {'name': 'Cervical Neck Stretch & Scapular Squeeze', 'category': 'Spine & Posture', 'sets': 3, 'reps': '10 slow holds', 'icon': 'fa-spa', 'reason': 'Relieves screen-induced neck tension and eye strain.'},
                {'name': 'Thoracic Spine Windmills', 'category': 'Mobility', 'sets': 3, 'reps': '10 reps/side', 'icon': 'fa-sync-alt', 'reason': 'Unlocks mid-back stiffness from 8+ hours at a keyboard.'},
                {'name': 'Jumping Jacks / Shadow Boxing', 'category': 'Cardio', 'sets': 4, 'reps': '60 secs', 'icon': 'fa-heartbeat', 'reason': 'Boosts blood flow and mental clarity between coding sprints.'},
                {'name': 'Cat-Cow & Child’s Pose Stretch', 'category': 'Recovery', 'sets': 3, 'reps': '45 secs', 'icon': 'fa-child', 'reason': 'Decompresses lumbar spine.'}
            ],
            'weight_loss': [
                {'name': 'High-Knee Desk Burpees', 'category': 'Full Body HIIT', 'sets': 4, 'reps': '45 secs', 'icon': 'fa-fire-alt', 'reason': 'Maximal metabolic rate spike in minimal time.'},
                {'name': 'Air Squats to Chair Touch', 'category': 'Lower Body & Cardio', 'sets': 4, 'reps': '20 reps', 'icon': 'fa-redo', 'reason': 'Burns fat and strengthens legs for desk longevity.'},
                {'name': 'Bicycle Crunches', 'category': 'Abs & Obliques', 'sets': 3, 'reps': '20 reps', 'icon': 'fa-check', 'reason': 'Shreds abdominal fat and improves core control.'},
                {'name': 'Seated Torso Twists & Stretch', 'category': 'Desk Mobility', 'sets': 3, 'reps': '15 reps', 'icon': 'fa-child', 'reason': 'Keeps waistline active even during long meetings.'}
            ]
        }

        recommendations = exercise_database.get(goal, exercise_database['lean_athletic'])

        ai_summary = {
            'goal_title': goal.replace('_', ' ').title(),
            'daily_duration': f"{available_time} minutes",
            'recommended_frequency': '4-5 Days / Week',
            'ai_insight': f"Based on your {desk_hours} hours of daily desk sitting, this plan prioritizes postural balance, core stability, and targeted calorie burning."
        }

        return {
            'status': 'success',
            'ai_summary': ai_summary,
            'exercises': recommendations
        }

    def recalculate_missed_exercises(self, data):
        missed = data.get('missed_exercises', [])
        available_days = data.get('remaining_days', 3)
        
        recalculated_plan = []
        for ex in missed:
            ex_name = ex.get('name', 'Workout')
            missed_sets = ex.get('sets', 3)
            
            recalculated_plan.append({
                'exercise': ex_name,
                'original_missed_sets': missed_sets,
                'recalculated_strategy': f"Add {max(1, round(missed_sets / available_days))} extra sets over the next {available_days} days or convert into desk micro-sets."
            })
            
        return {
            'status': 'recalculated',
            'message': 'Schedule dynamically updated to prevent burnout!',
            'recalculated_plan': recalculated_plan
        }

if __name__ == '__main__':
    import sys
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print(f"ShapeFit Python Backend Server running at http://localhost:{PORT}")
    print(f"Login page accessible at http://localhost:{PORT}/login_page.html")
    http.server.HTTPServer(('0.0.0.0', PORT), ShapeFitHandler).serve_forever()
