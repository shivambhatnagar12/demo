
from flask_cors import CORS
from flask import Flask, request, jsonify
from retrieval import ask_question

app = Flask(__name__)
CORS(app)


@app.route("/chat", methods=["POST"])
def ask():

    try:
        data = request.get_json()

        if not data or not data.get("question"):
            return jsonify({
                "error": "Question is required"
            }), 400

        question = data["question"]

        # Delegate to retrieval.py
        answer = ask_question(question)

        return jsonify({
            "answer": answer
        }), 200

    except Exception as e:
        print(f"Error: {e}")

        return jsonify({
            "error": "Failed to generate response"
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
