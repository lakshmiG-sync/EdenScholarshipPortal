import os
import cv2
import numpy as np
from insightface.app import FaceAnalysis

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
TEST_DIR = os.path.join(BASE_DIR, "test-images")

SAME_DIR = os.path.join(TEST_DIR, "same")
DIFFERENT_DIR = os.path.join(TEST_DIR, "different")

THRESHOLD = 0.85


print("=" * 60)
print("   INSIGHTFACE ACCURACY / THRESHOLD TEST")
print("=" * 60)

print("\nLoading InsightFace buffalo_l...")

app = FaceAnalysis(
    name="buffalo_l",
    providers=["CPUExecutionProvider"]
)

app.prepare(
    ctx_id=-1,
    det_size=(640, 640)
)

print("Model loaded successfully.")


def get_embedding(image_path):
    image = cv2.imread(image_path)

    if image is None:
        print(f"ERROR: Cannot read {image_path}")
        return None

    faces = app.get(image)

    if len(faces) == 0:
        print(f"NO FACE: {image_path}")
        return None

    if len(faces) > 1:
        print(f"MULTIPLE FACES: {image_path}")
        return None

    embedding = faces[0].embedding

    # Normalize embedding
    embedding = embedding / np.linalg.norm(embedding)

    return embedding


def similarity(embedding1, embedding2):
    return float(np.dot(embedding1, embedding2))


def find_images(folder):
    valid_extensions = (
        ".jpg",
        ".jpeg",
        ".png",
        ".webp"
    )

    return [
        os.path.join(folder, f)
        for f in os.listdir(folder)
        if f.lower().endswith(valid_extensions)
    ]


def test_category(category_dir, expected_same):
    results = []

    if not os.path.exists(category_dir):
        print(f"\nFolder does not exist: {category_dir}")
        return results

    people = sorted(os.listdir(category_dir))

    for person in people:

        person_dir = os.path.join(category_dir, person)

        if not os.path.isdir(person_dir):
            continue

        images = find_images(person_dir)

        if len(images) < 2:
            print(
                f"\nWARNING: {person} has fewer than 2 images."
            )
            continue

        # First two images are treated as the pair
        image1 = images[0]
        image2 = images[1]

        print(f"\nTesting {person}")
        print(f"  Image 1: {os.path.basename(image1)}")
        print(f"  Image 2: {os.path.basename(image2)}")

        emb1 = get_embedding(image1)
        emb2 = get_embedding(image2)

        if emb1 is None or emb2 is None:
            print("  SKIPPED")
            continue

        score = similarity(emb1, emb2)

        predicted_same = score >= THRESHOLD

        correct = predicted_same == expected_same

        print(f"  Score: {score:.4f}")
        print(f"  Expected: {'SAME' if expected_same else 'DIFFERENT'}")
        print(f"  Predicted: {'SAME' if predicted_same else 'DIFFERENT'}")
        print(f"  Correct: {'YES' if correct else 'NO'}")

        results.append({
            "person": person,
            "score": score,
            "expected_same": expected_same,
            "predicted_same": predicted_same,
            "correct": correct
        })

    return results


print("\n\n========== SAME PERSON TESTS ==========")

same_results = test_category(
    SAME_DIR,
    expected_same=True
)


print("\n\n========== DIFFERENT PERSON TESTS ==========")

different_results = test_category(
    DIFFERENT_DIR,
    expected_same=False
)


all_results = same_results + different_results

print("\n\n" + "=" * 60)
print("RESULTS")
print("=" * 60)

if not all_results:
    print("\nNo test results found.")
    print("Check your test-images folder structure.")
    exit()


correct = sum(
    1 for result in all_results
    if result["correct"]
)

accuracy = correct / len(all_results)

print(f"\nTotal tests: {len(all_results)}")
print(f"Correct: {correct}")
print(f"Incorrect: {len(all_results) - correct}")
print(f"Accuracy: {accuracy * 100:.2f}%")


same_scores = [
    r["score"]
    for r in same_results
]

different_scores = [
    r["score"]
    for r in different_results
]


print("\n--- SAME PERSON SCORES ---")

for score in same_scores:
    print(f"{score:.4f}")

if same_scores:
    print(f"Minimum SAME score: {min(same_scores):.4f}")
    print(f"Maximum SAME score: {max(same_scores):.4f}")
    print(f"Average SAME score: {np.mean(same_scores):.4f}")


print("\n--- DIFFERENT PERSON SCORES ---")

for score in different_scores:
    print(f"{score:.4f}")

if different_scores:
    print(f"Minimum DIFFERENT score: {min(different_scores):.4f}")
    print(f"Maximum DIFFERENT score: {max(different_scores):.4f}")
    print(f"Average DIFFERENT score: {np.mean(different_scores):.4f}")


print("\n--- CURRENT THRESHOLD ---")
print(f"Threshold: {THRESHOLD}")

if same_scores:
    false_rejections = sum(
        1 for score in same_scores
        if score < THRESHOLD
    )
else:
    false_rejections = 0

if different_scores:
    false_acceptances = sum(
        1 for score in different_scores
        if score >= THRESHOLD
    )
else:
    false_acceptances = 0

print(f"False rejections: {false_rejections}")
print(f"False acceptances: {false_acceptances}")


print("\n" + "=" * 60)
print("TEST COMPLETE")
print("=" * 60)