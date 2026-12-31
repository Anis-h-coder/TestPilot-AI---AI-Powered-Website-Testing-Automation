from ai_analyzer.failure_analyzer import analyze_failure

error = """
AssertionError:
Expected inventory page but login page remained open.
"""

result = analyze_failure(error)

print("\n========== AI FAILURE ANALYSIS ==========\n")
print(result)