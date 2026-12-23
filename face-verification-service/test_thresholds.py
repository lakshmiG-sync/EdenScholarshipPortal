import os
import glob
import csv
import time
import cv2
import numpy as np
from insightface.app import FaceAnalysis

def main():
    print("==================================================================")
    print("   INSIGHTFACE REAL THRESHOLD CALIBRATION & EVALUATION SCRIPT    ")
    print("==================================================================")

    # 1. Load InsightFace Model
    print("\n[1] Loading InsightFace FaceAnalysis (buffalo_l, CPU mode)...")
    start_time = time.time()
    face_app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
    face_app.prepare(ctx_id=-1, det_size=(640, 640))
    print(f"    Model loaded successfully in {time.time() - start_time:.2f}s")

    base_dir = os.path.dirname(os.path.abspath(__file__))
    test_images_dir = os.path.join(base_dir, "test-images")
    same_dir = os.path.join(test_images_dir, "same")
    different_dir = os.path.join(test_images_dir, "different")

    def process_person_folders(folder_path):
        scores = []
        person_folders = [os.path.join(folder_path, f) for f in os.listdir(folder_path) if os.path.isdir(os.path.join(folder_path, f))]
        
        for person_dir in sorted(person_folders):
            person_name = os.path.basename(person_dir)
            valid_exts = ("*.jpg", "*.jpeg", "*.png", "*.bmp", "*.webp")
            image_files = []
            for ext in valid_exts:
                image_files.extend(glob.glob(os.path.join(person_dir, ext)))
                image_files.extend(glob.glob(os.path.join(person_dir, ext.upper())))
            image_files = sorted(list(set(image_files)))

            if len(image_files) < 2:
                print(f"    [SKIP] {person_name}: Found less than 2 images ({len(image_files)})")
                continue

            img1_path = image_files[0]
            img2_path = image_files[1]

            img1 = cv2.imread(img1_path)
            img2 = cv2.imread(img2_path)

            if img1 is None or img2 is None:
                print(f"    [SKIP] {person_name}: Could not read image files.")
                continue

            faces1 = face_app.get(img1)
            faces2 = face_app.get(img2)

            if len(faces1) == 0 or len(faces2) == 0:
                print(f"    [WARN] {person_name}: Face not detected (img1 faces: {len(faces1)}, img2 faces: {len(faces2)})")
                continue

            emb1 = faces1[0].normed_embedding
            emb2 = faces2[0].normed_embedding

            # Cosine similarity
            similarity = float(np.dot(emb1, emb2))
            scores.append((person_name, similarity))
            print(f"    [SUCCESS] {person_name}: Cosine Similarity = {similarity:.4f}", flush=True)

        return scores

    # 2. Extract Scores for SAME and DIFFERENT Person Pairs
    print("\n[2] Processing SAME PERSON Image Pairs...", flush=True)
    same_pairs = process_person_folders(same_dir)
    same_scores = [s[1] for s in same_pairs]

    print("\n[3] Processing DIFFERENT PERSON Image Pairs...", flush=True)
    different_pairs = process_person_folders(different_dir)
    different_scores = [s[1] for s in different_pairs]

    if not same_scores or not different_scores:
        print("\n[ERROR] Insufficient dataset scores collected for threshold evaluation.")
        return

    # Statistics Calculation
    same_min, same_max, same_avg = min(same_scores), max(same_scores), float(np.mean(same_scores))
    diff_min, diff_max, diff_avg = min(different_scores), max(different_scores), float(np.mean(different_scores))

    # 3. Evaluate Thresholds from 0.10 through 0.90 (step 0.01)
    thresholds = [round(t, 2) for t in np.arange(0.10, 0.91, 0.01)]
    results = []

    num_same = len(same_scores)
    num_diff = len(different_scores)
    total_pairs = num_same + num_diff

    for t in thresholds:
        tp = sum(1 for s in same_scores if s >= t)
        fn = sum(1 for s in same_scores if s < t)
        tn = sum(1 for s in different_scores if s < t)
        fp = sum(1 for s in different_scores if s >= t)

        accuracy = (tp + tn) / total_pairs if total_pairs > 0 else 0.0
        precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        far = fp / num_diff if num_diff > 0 else 0.0
        frr = fn / num_same if num_same > 0 else 0.0

        results.append({
            "threshold": t,
            "tp": tp,
            "tn": tn,
            "fp": fp,
            "fn": fn,
            "accuracy": accuracy,
            "precision": precision,
            "recall": recall,
            "far": far,
            "frr": frr
        })

    # 4. Save Results to threshold-results.csv
    csv_path = os.path.join(base_dir, "threshold-results.csv")
    fieldnames = ["threshold", "tp", "tn", "fp", "fn", "accuracy", "precision", "recall", "far", "frr"]
    
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for r in results:
            writer.writerow(r)
    print(f"\n[4] Saved complete threshold evaluation results to: {csv_path}")

    # 5. Identify Best Threshold (Balancing FAR & FRR / Maximizing Accuracy)
    # Sort by minimal FAR + FRR, minimal |FAR - FRR|, then highest accuracy
    sorted_candidates = sorted(
        results,
        key=lambda r: (abs(r["far"] - r["frr"]), -(r["accuracy"]), (r["far"] + r["frr"]))
    )
    best_res = sorted_candidates[0]

    # 6. Print Threshold Comparison Table
    print("\n" + "=" * 90)
    print("                      THRESHOLD COMPARISON TABLE (0.10 to 0.90)                      ")
    print("=" * 90)
    print(f"{'Thresh':<8}{'TP':<6}{'TN':<6}{'FP':<6}{'FN':<6}{'Accuracy':<12}{'Precision':<12}{'Recall':<12}{'FAR':<10}{'FRR':<10}")
    print("-" * 90)

    for r in results:
        marker = " <-- BEST" if r["threshold"] == best_res["threshold"] else ""
        print(f"{r['threshold']:<8.2f}{r['tp']:<6}{r['tn']:<6}{r['fp']:<6}{r['fn']:<6}"
              f"{r['accuracy']*100:<11.2f}%{r['precision']*100:<11.2f}%{r['recall']*100:<11.2f}%"
              f"{r['far']*100:<9.2f}%{r['frr']*100:<9.2f}%{marker}")

    print("=" * 90)

    # 7. Print Final Calibration Summary
    print("\n" + "=" * 60)
    print("           REAL INSIGHTFACE CALIBRATION SUMMARY            ")
    print("=" * 60)
    print(f"  SAME PERSON Scores      : Min = {same_min:.4f}, Max = {same_max:.4f}, Avg = {same_avg:.4f}")
    print(f"  DIFFERENT PERSON Scores : Min = {diff_min:.4f}, Max = {diff_max:.4f}, Avg = {diff_avg:.4f}")
    print("-" * 60)
    print(f"  SELECTED BEST THRESHOLD : {best_res['threshold']:.2f}")
    print(f"  Accuracy at Threshold   : {best_res['accuracy']*100:.2f}%")
    print(f"  FAR at Threshold        : {best_res['far']*100:.2f}% ({best_res['fp']}/{num_diff} false acceptances)")
    print(f"  FRR at Threshold        : {best_res['frr']*100:.2f}% ({best_res['fn']}/{num_same} false rejections)")
    print(f"  TP / TN / FP / FN       : {best_res['tp']} / {best_res['tn']} / {best_res['fp']} / {best_res['fn']}")
    print("=" * 60)
    print("\nNote: Production API endpoints and Spring Boot rules were NOT modified.")

if __name__ == "__main__":
    main()
