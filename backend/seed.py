"""Seed script for ASTRALENS: 8 theory-rich courses with mid-lesson checkpoints, 16 exams, 5 internships, peer ranks, doubt sessions, and pending admin approval."""
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.database import Base, SessionLocal, engine
from app.models import (
    Application,
    Attempt,
    Certificate,
    Course,
    DoubtSession,
    Enrollment,
    Exam,
    Internship,
    Lesson,
    LessonProgress,
    Notification,
    Question,
    SupportTicket,
    User,
)
from app.security import hash_password


def _cp(cid: str, prompt: str, options: list[str], correct: int, expl: str, topic: str) -> dict:
    return {
        "id": cid,
        "prompt": prompt,
        "options": options,
        "correct_index": correct,
        "explanation": expl,
        "topic": topic,
    }


def run_seed(db: Session) -> None:
    if db.query(User).count() > 0:
        return

    now = datetime.now(timezone.utc)

    # 1. Users (approved demo accounts + 1 pending public user for Admin approval demo)
    admin = User(
        name="Dr. Aria Sen",
        email="admin@astralens.edu",
        password_hash=hash_password("Admin@123"),
        role="admin",
        approval_status="approved",
        college="ASTRALENS Observatory",
        college_id="AST-ADM-001",
        branch="Academic Operations",
        skills=["Curriculum Design", "Analytics", "Leadership"],
        bio="Academic Director at ASTRALENS. Helping learners bring complex ideas into focus.",
        public_profile=True,
    )
    instructor = User(
        name="Prof. Aarav Mehta",
        email="instructor@astralens.edu",
        password_hash=hash_password("Instructor@123"),
        role="instructor",
        approval_status="approved",
        college="ASTRALENS Faculty",
        college_id="AST-FAC-001",
        branch="Computer Science & Systems",
        skills=["Python", "Algorithms", "Cloud", "System Design"],
        bio="Principal Mentor for Algorithms, Cloud Systems, and Live Doubt Sessions.",
        public_profile=True,
    )
    student = User(
        name="Naina Kumari",
        email="naina@astralens.edu",
        password_hash=hash_password("Student@123"),
        role="student",
        approval_status="approved",
        college="Horizon Institute of Technology",
        college_id="HIT-2026-CS042",
        branch="B.E. Computer Science & Engineering · 5th Sem",
        skills=["Python", "Data Structures", "Pandas", "React", "SQL"],
        github_url="https://github.com/naina-kumari",
        linkedin_url="https://linkedin.com/in/naina-kumari",
        bio="Exploring algorithms, data analytics, and distributed engineering inside ASTRALENS.",
        public_profile=True,
    )
    peer1 = User(
        name="Rohan Verma",
        email="rohan@astralens.edu",
        password_hash=hash_password("Student@123"),
        role="student",
        approval_status="approved",
        college="Horizon Institute of Technology",
        college_id="HIT-2026-IS019",
        branch="B.E. Information Science · 5th Sem",
        skills=["TypeScript", "FastAPI", "PostgreSQL"],
        public_profile=True,
    )
    peer2 = User(
        name="Priya Sharma",
        email="priya@astralens.edu",
        password_hash=hash_password("Student@123"),
        role="student",
        approval_status="approved",
        college="Metro Institute of Tech",
        college_id="MIT-2026-CS108",
        branch="B.Tech CSE",
        skills=["Python", "DP", "SQL"],
        public_profile=True,
    )
    peer3 = User(
        name="Devansh Kapoor",
        email="devansh@astralens.edu",
        password_hash=hash_password("Student@123"),
        role="student",
        approval_status="approved",
        college="Vanguard Institute",
        college_id="VIT-2026-AI031",
        branch="B.Tech AI & DS",
        skills=["NumPy", "Pandas", "ML"],
        public_profile=True,
    )
    peer4 = User(
        name="Sanya Iyer",
        email="sanya@astralens.edu",
        password_hash=hash_password("Student@123"),
        role="student",
        approval_status="approved",
        college="National Tech University",
        college_id="NTU-2026-DS014",
        branch="B.E. Data Science",
        skills=["Python", "Statistics"],
        public_profile=True,
    )
    pending_public = User(
        name="Arjun Malhotra",
        email="arjun.public@college.edu",
        password_hash=hash_password("Student@123"),
        role="student",
        approval_status="pending",
        college="Apex Engineering College",
        college_id="AEC-2026-EC077",
        branch="B.E. Electronics & Computing",
        skills=["Python", "Linux"],
        public_profile=True,
    )
    db.add_all([admin, instructor, student, peer1, peer2, peer3, peer4, pending_public])
    db.flush()

    # 2. Eight Theory-Rich Courses with Mid-Lesson Checkpoints
    courses_spec = [
        {
            "slug": "python-dsa-constellation",
            "title": "Python Data Structures & Algorithms",
            "subtitle": "Master asymptotic clarity, sliding windows, trees, graphs, and DP in Python.",
            "description": "Build algorithmic intuition from first principles. Every lesson combines deep complexity theory, invariant proofs, worked Python patterns, and mid-lesson checkpoints so you pinpoint weak spots immediately.",
            "category": "Data Engineering",
            "level": "Intermediate",
            "duration": "6 Weeks",
            "constellation_name": "Orion",
            "accent_color": "violet",
            "lessons": [
                (
                    "Asymptotic Clarity & Amortized Complexity",
                    22, 15, 72,
                    "Understand Big-O, Omega, Theta, recurrence trees, and amortized O(1) resizing.",
                    "## Core Theory: Why Growth Curves Matter\n\nAlgorithmic analysis measures how runtime and memory scale as input size `n` grows toward infinity, ignoring hardware constants.\n\n- **O(1) Constant**: Direct array index or hash bucket lookup.\n- **O(log n) Logarithmic**: Each step eliminates a constant fraction (e.g. half) of remaining candidates.\n- **O(n log n) Linearithmic**: Optimal comparison sorting (`Timsort`, `Merge Sort`) divides into `log n` levels doing `O(n)` merge work per level.\n\n### Amortized Analysis Intuition\nPython `list.append()` occasionally triggers an `O(n)` table resize when capacity doubles. Across `n` appends, total copy work is `1 + 2 + 4 + ... + n < 2n`, making the **amortized cost O(1)** per append.\n\n### Common Pitfalls\n- Calling `x in list` inside a `for` loop silently turns `O(n)` into `O(n^2)`.\n- String concatenation in a loop (`s += ch`) copies immutable strings; prefer `''.join(parts)`.",
                    [
                        _cp("dsa1-1", "Why is Python list.append() considered O(1) amortized despite occasional resizing?", ["Python never allocates memory", "Geometric capacity doubling bounds total copy operations to < 2n over n appends", "Lists are linked nodes", "CPython skips bounds checks"], 1, "Doubling capacity means resizes occur exponentially rarely, keeping average cost O(1).", "Complexity & Hashing"),
                        _cp("dsa1-2", "What is the time complexity of checking `target in my_list` inside a loop of n items?", ["O(n)", "O(n log n)", "O(n^2)", "O(1)"], 2, "Linear scan O(n) inside an O(n) loop produces O(n^2).", "Complexity & Hashing"),
                    ],
                ),
                (
                    "Arrays, Hashing & Sliding Window Invariants",
                    24, 34, 42,
                    "Convert quadratic brute-force scans into linear single-pass invariants.",
                    "## Core Theory: Invariants & State Reuse\n\nA **Sliding Window** maintains two pointers `[left, right]` over contiguous elements so each element enters and leaves the window at most once (`O(n)` total).\n\n### Fixed vs Variable Windows\n1. **Fixed-size (`k`)**: Add `nums[right]`, subtract `nums[right - k]`.\n2. **Variable-size**: Expand `right` to satisfy a condition; shrink `left` while the window violates a constraint (e.g. longest substring with at most `k` distinct chars).\n\n```python\ndef max_subarray_sum(nums, k):\n    window = sum(nums[:k])\n    best = window\n    for i in range(k, len(nums)):\n        window += nums[i] - nums[i - k]\n        best = max(best, window)\n    return best\n```\n\n### Edge Cases\nAlways check whether negative numbers break monotonicity — variable shrinking windows require monotonic constraints (like non-negative sums or frequency counts).",
                    [
                        _cp("dsa2-1", "When can a variable-size sliding window fail to find the optimal subarray sum?", ["When all numbers are positive", "When negative numbers break monotonicity on shrinking left", "When array length is odd", "When k = 1"], 1, "Negative numbers mean shrinking left can increase the sum, breaking monotonic window guarantees; use prefix sums + hashmap instead.", "Sliding Window"),
                        _cp("dsa2-2", "How many total pointer advances happen across an array of length n in a standard sliding window?", ["n^2", "At most 2n (O(n))", "n log n", "2^n"], 1, "Both left and right move strictly forward from 0 to n, giving at most 2n steps.", "Sliding Window"),
                    ],
                ),
                (
                    "Stacks, Queues & Monotonic Structures",
                    22, 52, 24,
                    "Model monotonic next-greater queries and sliding-window extrema in O(n).",
                    "## Core Theory: Monotonicity Invariant\n\nA **Monotonic Stack** enforces strict ordering (either increasing or decreasing) from bottom to top. Whenever a new element breaks the order, we pop until the invariant holds again.\n\n### Why Is It O(n)?\nEven though there is a `while` loop inside a `for` loop, each index is pushed **once** and popped **at most once**. Total stack operations <= `2n`.\n\n### Applications\n- Next Greater Element / Daily Temperatures\n- Largest Rectangle in Histogram\n- Sliding Window Maximum using a **Monotonic Deque**.",
                    [
                        _cp("dsa3-1", "In a monotonic decreasing stack used for Next Greater Element, what triggers popping?", ["Every iteration unconditionally", "When the incoming element is greater than the stack top", "When the stack is empty", "Only at the end of the array"], 1, "An incoming larger value resolves the 'next greater' answer for all smaller tops.", "Stacks & Queues"),
                        _cp("dsa3-2", "Which data structure finds the maximum in every window of size k in O(n) total time?", ["Min-Heap only", "Monotonic Decreasing Deque", "Singly Linked List", "Binary Search Tree"], 1, "A deque lets you pop stale out-of-window indices from the front and smaller values from the back in O(1) amortized.", "Stacks & Queues"),
                    ],
                ),
                (
                    "Trees, Tries & Graph Traversals",
                    28, 70, 50,
                    "Master BFS shortest paths, DFS cycle detection, and prefix tries.",
                    "## Core Theory: Graph & Tree Exploration\n\n- **BFS (Queue)**: Visits vertices by hop distance `0, 1, 2...` — guarantees shortest path in **unweighted** graphs.\n- **DFS (Recursion / Stack)**: Explores a branch to exhaustion; tracks `visiting` vs `visited` states to detect cycles in directed graphs.\n- **Topological Sort (Kahn's BFS)**: Repeatedly dequeues nodes with `in_degree == 0` to order DAG dependencies.\n\n### Tries (Prefix Trees)\nEach edge stores a character. Lookup, insertion, and prefix search run in `O(L)` where `L` is word length, independent of dictionary size `N`.",
                    [
                        _cp("dsa4-1", "To detect a cycle in a DIRECTED graph during DFS, how many node states do you need?", ["1 (visited)", "2 (unvisited, visited)", "3 (unvisited, visiting/in-stack, visited)", "None"], 2, "You must distinguish an ancestor currently on the recursion stack from an already finished sibling branch.", "Graphs & Traversals"),
                        _cp("dsa4-2", "What is the time complexity to check if any word in a Trie starts with prefix P of length L?", ["O(N * L)", "O(L)", "O(log N)", "O(1)"], 1, "Walking down L character edges takes O(L) regardless of how many words exist in the Trie.", "Trees & Tries"),
                    ],
                ),
                (
                    "Dynamic Programming & Greedy Proof",
                    30, 86, 26,
                    "Derive state transitions, memoization vs tabulation, and space compression.",
                    "## Core Theory: Optimal Substructure & Overlapping Subproblems\n\nDynamic Programming avoids recomputing identical subproblems by caching results:\n1. **Top-Down (Memoization)**: Natural recursion + `@lru_cache`.\n2. **Bottom-Up (Tabulation)**: Iterative table filling in dependency order — eliminates recursion stack limits and enables 1D rolling-array space optimization.\n\n### Greedy vs DP\nGreedy commits to a locally optimal choice forever (e.g. Activity Selection by earliest finish time). When local choices can conflict globally (e.g. 0/1 Knapsack or arbitrary Coin Change), you need DP.",
                    [
                        _cp("dsa5-1", "Why must 0/1 Knapsack 1D space optimization iterate capacity `w` from W down to weight[i]?", ["To sort weights", "To ensure each item is used at most once instead of unbounded times", "To avoid array indexing", "For faster CPU cache only"], 1, "Iterating backwards reads states from the previous item row without overwriting them early.", "Dynamic Programming"),
                        _cp("dsa5-2", "When does Greedy fail where DP succeeds?", ["When optimal substructure fails", "When a locally optimal choice precludes the globally optimal combination", "Only on sorted inputs", "Never"], 1, "Problems like 0/1 Knapsack require evaluating tradeoffs across combinations rather than a single greedy rule.", "Dynamic Programming"),
                    ],
                ),
            ],
            "exams": [
                {
                    "title": "Python DSA: Foundations & Linear Structures",
                    "description": "Tests complexity analysis, hashing, sliding windows, and stacks.",
                    "duration_minutes": 15,
                    "unlock_percentage": 40,
                    "passing_score": 60,
                    "questions": [
                        ("What is the average-case time complexity of looking up a key in a Python dict?", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 0, "Python dictionaries use open-addressing hash tables, giving O(1) average lookup time.", "Complexity & Hashing"),
                        ("Which technique turns nested O(n^2) contiguous subarray checks into O(n)?", ["Binary Lifting", "Sliding Window", "Bellman-Ford", "Bubble Sort"], 1, "Sliding windows reuse the previous window state when advancing one element at a time.", "Sliding Window"),
                        ("A monotonic decreasing stack is best suited for finding:", ["Median of a stream", "Next greater element", "Minimum spanning tree", "String hash"], 1, "Popping smaller elements whenever a larger element arrives reveals the next greater element in O(n).", "Stacks & Queues"),
                        ("What is the space complexity of recursive DFS on a balanced binary tree of n nodes?", ["O(1)", "O(log n)", "O(n)", "O(n^2)"], 1, "Call stack depth equals tree height, which is O(log n) for a balanced binary tree.", "Complexity & Hashing"),
                        ("In Python, slicing a list `arr[a:b]` of length k takes:", ["O(1) time", "O(log k) time", "O(k) time", "O(n^2) time"], 2, "Slicing copies k references into a new list, taking O(k) time and space.", "Arrays & Hashing"),
                    ],
                },
                {
                    "title": "Python DSA: Trees, Graphs & Dynamic Programming",
                    "description": "Evaluates traversal mastery, graph invariants, and DP state transitions.",
                    "duration_minutes": 20,
                    "unlock_percentage": 80,
                    "passing_score": 65,
                    "questions": [
                        ("Which traversal guarantees the shortest path in an unweighted graph?", ["Depth-First Search", "Breadth-First Search", "Inorder Traversal", "Postorder Traversal"], 1, "BFS visits vertices in non-decreasing order of edge distance from the source.", "Graphs & Traversals"),
                        ("Kahn's algorithm produces a topological sort by repeatedly removing vertices with:", ["Out-degree 0", "In-degree 0", "Highest weight", "Odd degree"], 1, "Vertices with in-degree 0 have no unmet prerequisites.", "Graphs & Traversals"),
                        ("Which two properties indicate a problem fits Dynamic Programming?", ["Greedy choice & sorting", "Overlapping subproblems & optimal substructure", "Randomness & hashing", "Bipartiteness & cycles"], 1, "DP caches solutions to overlapping subproblems that compose into an optimal global answer.", "Dynamic Programming"),
                        ("Inserting a word of length L into a Trie takes:", ["O(1)", "O(L)", "O(L log N)", "O(N)"], 1, "Each character advances or creates one node along a path of length L.", "Trees & Tries"),
                        ("0/1 Knapsack with N items and capacity W can be space-optimized from O(N*W) down to:", ["O(N)", "O(W)", "O(1)", "O(log W)"], 1, "Iterating capacity backwards lets a single 1D array of size W+1 suffice.", "Dynamic Programming"),
                    ],
                },
            ],
        },
        {
            "slug": "data-analytics-with-python",
            "title": "Data Analytics with Python",
            "subtitle": "Transform messy datasets into crisp insights with Pandas, NumPy, and visual storytelling.",
            "description": "Learn vectorized NumPy memory layouts, defensive Pandas pipelines, relational joins, robust statistics, and executive storytelling.",
            "category": "Data Analytics",
            "level": "Intermediate",
            "duration": "5 Weeks",
            "constellation_name": "Lyra",
            "accent_color": "teal",
            "lessons": [
                (
                    "NumPy Vectorization & Broadcasting",
                    20, 18, 64,
                    "Understand contiguous memory strides, dtype alignment, and broadcasting rules.",
                    "## Core Theory: Why Vectorization Beats Python Loops\n\nA Python `list` holds pointers to boxed `PyObject` structs scattered in memory. A NumPy `ndarray` stores homogeneous raw C types in **contiguous memory**, allowing SIMD CPU instructions.\n\n### Broadcasting Rules\nAlign two shapes from the **trailing dimension**: two dimensions are compatible if they are equal OR one of them equals `1`.",
                    [
                        _cp("da1-1", "Why is NumPy 20–100x faster than Python loops for numeric arrays?", ["It uses multiple browser tabs", "Contiguous typed memory + C/SIMD loops without per-element Python boxing", "It skips decimals", "It compresses floats to strings"], 1, "Contiguous buffers let C loops and CPU vector registers run without Python interpreter dispatch overhead.", "NumPy Vectorization"),
                        _cp("da1-2", "Can shapes (4, 3) and (3,) be broadcast together in NumPy?", ["Yes, trailing dimension 3 matches", "No, dimensions differ", "Only for integers", "Only with transpose"], 0, "(3,) aligns to (1, 3) and broadcasts across the 4 rows.", "NumPy Vectorization"),
                    ],
                ),
                (
                    "DataFrames, Indexing & Defensive Cleaning",
                    24, 38, 35,
                    "Avoid SettingWithCopyWarning, handle missing values, and parse types cleanly.",
                    "## Core Theory: Clean Data Contracts\n\nReal datasets arrive with mixed types, sentinel nulls (`'N/A'`, `-1`), and whitespace.\n- Use `.loc[row_mask, col]` for explicit assignment so you never mutate a transient view.\n- Prefer `.isna()` + domain-aware imputation (`median` for skewed numerics, `'Unknown'` for categories) over blindly dropping rows.",
                    [
                        _cp("da2-1", "Which Pandas accessor selects strictly by integer zero-based position?", [".loc", ".iloc", ".at", ".where"], 1, ".iloc uses integer position while .loc uses index/column labels.", "Cleaning & DataFrames"),
                        _cp("da2-2", "Why is median imputation often safer than mean imputation for skewed salary data?", ["Median is faster to compute", "Mean gets pulled heavily by extreme top outliers", "Median removes negative numbers", "Mean only works on strings"], 1, "Median resists extreme skew.", "Cleaning & DataFrames"),
                    ],
                ),
                (
                    "GroupBy, Joins & Window Aggregations",
                    24, 58, 55,
                    "Master split-apply-combine, relational cardinality, and rolling windows.",
                    "## Core Theory: Split-Apply-Combine & Join Cardinality\n\n`df.groupby('cohort').agg(avg_score=('score', 'mean'))` keeps output column names flat and self-documenting.\n\n### Join Pitfalls\nAlways validate key uniqueness before `pd.merge()` (`validate='many_to_one'`) so accidental duplicate keys don't silently explode row counts!",
                    [
                        _cp("da3-1", "What happens if both left and right tables contain duplicate join keys in an inner merge?", ["Pandas throws an error automatically", "Cartesian product multiplies matching rows silently", "Rows are averaged", "Keys are deleted"], 1, "Duplicate keys on both sides produce M*N rows unless validated.", "GroupBy & Joins"),
                    ],
                ),
                (
                    "Exploratory Statistics & Outlier Thinking",
                    22, 76, 30,
                    "Distinguish parametric vs robust metrics, IQR fences, and Simpson's Paradox.",
                    "## Core Theory: Distributions & Confounders\n\n- **IQR Rule**: Outliers fall outside `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]`.\n- **Simpson's Paradox**: A trend appearing across aggregated data can reverse inside subgroups when a confounding variable isn't stratified!",
                    [
                        _cp("da4-1", "What is Simpson's Paradox?", ["Mean equals mode", "An aggregate trend reverses when data is segmented by a confounding variable", "Variance becomes negative", "All outliers disappear"], 1, "Aggregation without controlling for group size or confounders can flip apparent conclusions.", "Exploratory Statistics"),
                    ],
                ),
                (
                    "Visual Storytelling & Decision Design",
                    20, 88, 68,
                    "Design uncluttered charts with clear hierarchy and honest scales.",
                    "## Core Theory: Pre-Attentive Visual Encoding\n\nPosition along a common scale (bar/line charts) is decoded far more accurately by human vision than angles or areas (pie/bubble charts). Always start bar charts at zero to avoid distorting proportions.",
                    [
                        _cp("da5-1", "Why should bar chart value axes generally start at zero?", ["To save ink", "Because bar length encodes magnitude proportionally; truncating exaggerates differences", "To hide outliers", "Matplotlib requires it"], 1, "Truncated baselines visually misrepresent relative ratios.", "Storytelling & Charts"),
                    ],
                ),
            ],
            "exams": [
                {
                    "title": "Data Analytics: NumPy & Pandas Core",
                    "description": "Covers vectorization, missing data handling, and DataFrame merges.",
                    "duration_minutes": 15,
                    "unlock_percentage": 40,
                    "passing_score": 60,
                    "questions": [
                        ("Which Pandas method removes rows containing any missing value?", ["df.dropna()", "df.fillna(0)", "df.isna()", "df.clean()"], 0, "dropna() filters out rows or columns with NaN entries.", "Cleaning & DataFrames"),
                        ("NumPy broadcasting allows operations between arrays of different shapes when trailing dimensions are:", ["Prime numbers", "Equal or one of them is 1", "Multiples of 8", "Sorted"], 1, "Dimensions are compatible when they match or one equals 1.", "NumPy Vectorization"),
                        ("Which join keeps all rows from the left DataFrame and matching rows from the right?", ["inner", "right", "left", "cross"], 2, "A left join preserves every record from the left table.", "GroupBy & Joins"),
                        ("To select rows by label in Pandas, you use:", ["df.iloc", "df.loc", "df.pos", "df.row"], 1, ".loc selects by index/column labels, while .iloc selects by integer position.", "Cleaning & DataFrames"),
                    ],
                },
                {
                    "title": "Data Analytics: Statistical Insights & Storytelling",
                    "description": "Evaluates distribution metrics, outlier detection, and chart design.",
                    "duration_minutes": 15,
                    "unlock_percentage": 80,
                    "passing_score": 60,
                    "questions": [
                        ("When data is heavily right-skewed (e.g. income), which measure best represents a typical value?", ["Arithmetic Mean", "Median", "Range", "Variance"], 1, "The median is robust against extreme high outliers.", "Exploratory Statistics"),
                        ("Interquartile Range (IQR) is defined as:", ["Q3 - Q1", "Max - Min", "Q2 - Q1", "Mean - Median"], 0, "IQR spans the middle 50% of sorted observations.", "Exploratory Statistics"),
                        ("Which chart is ideal for showing a continuous metric trend over time?", ["Pie chart", "Line chart", "Radar chart", "Treemap"], 1, "Line charts naturally encode ordered time progression.", "Storytelling & Charts"),
                        ("Correlation between two variables always implies causation.", ["True", "False"], 1, "Confounding variables or coincidence can create strong correlations without causation.", "Exploratory Statistics"),
                    ],
                },
            ],
        },
        {
            "slug": "full-stack-react-fastapi",
            "title": "Full-Stack Engineering: React & FastAPI",
            "subtitle": "Architect typed modern web apps with React, TypeScript, Tailwind, and FastAPI.",
            "description": "Bridge frontend craft and backend reliability with strict contracts, JWT auth, rate limiting, and zero-downtime deployment.",
            "category": "Web Engineering",
            "level": "Intermediate",
            "duration": "6 Weeks",
            "constellation_name": "Cassiopeia",
            "accent_color": "magenta",
            "lessons": [
                ("TypeScript Patterns & Discriminated Unions", 20, 16, 40, "Eliminate impossible UI states using algebraic types.", "## Core Theory: Making Invalid States Unrepresentable\n\nModel async workflows as `{ status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T }` so TypeScript forces exhaustive handling.", [_cp("fs1-1", "What is the key benefit of a discriminated union in React state?", ["Faster CSS", "Exhaustive compile-time checks prevent impossible flag combinations", "Smaller HTML", "Skips API calls"], 1, "A single discriminant field guarantees mutually exclusive states.", "TypeScript Patterns")]),
                ("60fps Motion & Code Splitting", 22, 35, 65, "Animate GPU-composited properties and lazy-load route chunks.", "## Core Theory: Browser Rendering Pipeline\n\nLayout -> Paint -> Composite. Animating `transform` and `opacity` skips Layout & Paint entirely, staying locked at 60fps.", [_cp("fs2-1", "Which properties skip Layout & Paint in browser rendering?", ["width & margin", "transform & opacity", "font-size & top", "border-width"], 1, "Compositor-only properties avoid expensive reflows.", "Motion & Performance")]),
                ("FastAPI Routers & Pydantic Contracts", 24, 55, 32, "Validate payloads at the boundary with zero boilerplate.", "## Core Theory: Boundary Validation\n\nNever trust client input. Pydantic parses and coerces JSON against typed schemas before business logic ever runs.", [_cp("fs3-1", "Where should input validation occur in a web app?", ["Frontend only", "Both frontend UX and strict backend API schemas", "Database triggers only", "Browser console"], 1, "Clients can be bypassed; backend validation is the security boundary.", "FastAPI & Pydantic")]),
                ("JWT Auth, Bcrypt & Rate Limiting", 22, 74, 62, "Salted password hashing, stateless tokens, and brute-force defense.", "## Core Theory: Credential Security\n\n`bcrypt` embeds a unique random salt and tunable cost factor (`rounds=12`) to resist GPU cracking. Pair login endpoints with sliding-window rate limits (`HTTP 429`).", [_cp("fs4-1", "Why does bcrypt include a per-password random salt?", ["To shorten tokens", "So identical passwords produce distinct hashes, defeating rainbow tables", "To speed up login", "To skip HTTPS"], 1, "Unique salts defeat precomputed hash tables.", "JWT Auth & Security")]),
                ("Production Deployment on Vercel & Render", 18, 88, 38, "CORS, health checks, and environment separation.", "## Core Theory: Zero-Secret Hygiene\n\nSeparate `SECRET_KEY` and `DATABASE_URL` into environment variables and configure explicit `allow_origins` on CORS.", [_cp("fs5-1", "Why should wildcard CORS `*` with `allow_credentials=True` be avoided?", ["It breaks CSS", "Browsers block it and it exposes authenticated APIs to arbitrary origins", "It slows SQL", "It disables HTTPS"], 1, "Explicit origin allowlists protect credentialed requests.", "JWT Auth & Security")]),
            ],
            "exams": [
                {
                    "title": "Full-Stack: React & TypeScript Architecture",
                    "description": "Covers hooks, type safety, and motion performance.",
                    "duration_minutes": 15,
                    "unlock_percentage": 40,
                    "passing_score": 60,
                    "questions": [
                        ("Which CSS properties are cheapest for browsers to animate at 60fps?", ["width and height", "transform and opacity", "top and left", "margin and padding"], 1, "transform and opacity run on the compositor thread without triggering layout reflows.", "Motion & Performance"),
                        ("Why should route components use React.lazy()?", ["To encrypt JSX", "To enable code splitting and smaller initial bundles", "To bypass TypeScript", "To disable caching"], 1, "Code splitting loads route chunks on demand, improving initial page speed.", "React Architecture"),
                        ("In TypeScript, `Partial<T>` does what?", ["Deletes keys", "Makes all properties of T optional", "Converts T to a union", "Freezes T"], 1, "Partial<T> marks every property of T as optional.", "TypeScript Patterns"),
                    ],
                },
                {
                    "title": "Full-Stack: FastAPI Security & Deployment",
                    "description": "Tests Pydantic validation, JWT auth, and production practices.",
                    "duration_minutes": 15,
                    "unlock_percentage": 80,
                    "passing_score": 60,
                    "questions": [
                        ("Which HTTP status code best represents a rate-limited request?", ["401", "403", "409", "429"], 3, "429 Too Many Requests signals rate limiting.", "JWT Auth & Security"),
                        ("Why does bcrypt include a per-password random salt?", ["To speed up hashing", "To defeat rainbow-table and identical-hash attacks", "To shorten passwords", "To encrypt JWTs"], 1, "Unique salts ensure identical passwords produce completely different hashes.", "JWT Auth & Security"),
                        ("FastAPI uses which library for request/response data validation?", ["Jinja2", "Pydantic", "Matplotlib", "Celery"], 1, "Pydantic enforces types and constraints at runtime.", "FastAPI & Pydantic"),
                    ],
                },
            ],
        },
        {
            "slug": "applied-ai-and-ml-foundations",
            "title": "Applied AI & Machine Learning Systems",
            "subtitle": "From gradient descent and leakage-free pipelines to grounded LLM evaluation.",
            "description": "Build rigorous ML intuition: loss landscapes, bias-variance tradeoffs, calibrated metrics, boosting ensembles, and deterministic LLM evals.",
            "category": "Artificial Intelligence",
            "level": "Advanced",
            "duration": "6 Weeks",
            "constellation_name": "Cygnus",
            "accent_color": "amber",
            "lessons": [
                ("Supervised Learning & Bias-Variance Tradeoff", 22, 20, 50, "Balance underfitting, overfitting, L1/L2 penalties, and gradient updates.", "## Core Theory: Generalization Error\n\nTotal error decomposes into **Bias^2 + Variance + Irreducible Noise**. Regularization (`L1` Lasso for sparsity, `L2` Ridge for weight shrinkage) trades small bias for large variance reduction.", [_cp("ai1-1", "Which regularization encourages exact zero weights for feature selection?", ["L2 Ridge", "L1 Lasso", "Dropout only", "BatchNorm"], 1, "L1 diamond geometry hits axes at exact zero.", "Supervised Learning")]),
                ("Feature Pipelines & Zero Data Leakage", 22, 42, 26, "Keep test statistics completely unseen during preprocessing.", "## Core Theory: Leakage Hygiene\n\nNever call `scaler.fit_transform(X)` before `train_test_split`. Wrap transformations inside `Pipeline` so CV folds stay hermetically isolated.", [_cp("ai2-1", "Why must StandardScaler be fit ONLY on training folds?", ["To save RAM", "Fitting on test data leaks future mean/variance into training", "Sklearn crashes otherwise", "It improves test latency"], 1, "Information from test splits inflates CV scores unrealistically.", "Feature Pipelines")]),
                ("Precision, Recall & Calibration", 20, 62, 50, "Evaluate imbalanced fraud, medical, or anomaly models honestly.", "## Core Theory: Confusion Matrix Mastery\n\n- **Precision**: Of predicted positives, how many are truly positive?\n- **Recall**: Of actual positives, how many did we catch?\n- **PR-AUC** beats ROC-AUC when positives are < 5%.", [_cp("ai3-1", "If positive cases are 0.5% of data, why is 99.5% Accuracy misleading?", ["Python rounds floats", "Predicting all negative achieves 99.5% accuracy while catching zero positives", "Accuracy ignores true negatives", "Precision becomes 100%"], 1, "Class imbalance makes majority-class guessing look artificially high on accuracy.", "Precision & Calibration")]),
                ("Tree Ensembles: Bagging vs Boosting", 24, 78, 74, "Understand Random Forests vs Gradient Boosted Trees.", "## Core Theory: Ensembles\n\n- **Bagging (Random Forest)**: Trains deep trees independently on bootstrap samples + random feature subsets -> crushes **variance**.\n- **Boosting (XGBoost/LightGBM)**: Trains shallow trees sequentially on prior residual errors -> crushes **bias**.", [_cp("ai4-1", "Boosting reduces error primarily by attacking:", ["Bias sequentially on residuals", "Input dimensions", "Label count", "Disk space"], 0, "Sequential residual fitting turns weak learners into a strong predictor.", "Tree Ensembles")]),
                ("Grounded LLM Systems & Deterministic Evals", 22, 88, 42, "Measure retrieval recall, faithfulness, and hallucination rates.", "## Core Theory: Evals Over Vibes\n\nSplit RAG quality into **Retrieval** (`Recall@k`) and **Generation** (`Faithfulness` to retrieved chunks + `Answer Relevance`).", [_cp("ai5-1", "What does Faithfulness measure in a RAG pipeline?", ["Token cost", "Whether generated claims are grounded in the retrieved source context", "UI speed", "Model size"], 1, "Faithfulness catches unsupported hallucinations.", "LLM Evaluation")]),
            ],
            "exams": [
                {
                    "title": "Applied AI: Core ML & Validation",
                    "description": "Covers generalization, leakage prevention, and classification metrics.",
                    "duration_minutes": 15,
                    "unlock_percentage": 40,
                    "passing_score": 60,
                    "questions": [
                        ("Fitting a StandardScaler on the full dataset before train/test split causes:", ["Faster convergence", "Data leakage", "Higher regularization", "Underfitting"], 1, "Test set statistics leak into training normalization.", "Feature Pipelines"),
                        ("Which metric balances Precision and Recall via their harmonic mean?", ["ROC-AUC", "R-squared", "F1 Score", "MAE"], 2, "F1 = 2 * (Precision * Recall) / (Precision + Recall).", "Precision & Calibration"),
                        ("L1 regularization encourages:", ["Larger weights", "Sparse feature weights (zeros)", "More layers", "Higher learning rates"], 1, "L1 penalty drives less useful weights to exact zero.", "Supervised Learning"),
                    ],
                },
                {
                    "title": "Applied AI: Ensembles & LLM Systems",
                    "description": "Covers boosting, bagging, and retrieval-grounded AI evaluation.",
                    "duration_minutes": 15,
                    "unlock_percentage": 80,
                    "passing_score": 60,
                    "questions": [
                        ("Random Forests primarily reduce model error by lowering:", ["Variance", "Input dimension", "Training speed", "Label noise"], 0, "Averaging many decorrelated trees lowers variance.", "Tree Ensembles"),
                        ("In RAG systems, checking whether answers are supported by retrieved context measures:", ["Latency", "Faithfulness / Groundedness", "Token cost", "Temperature"], 1, "Faithfulness verifies claims stay anchored to retrieved sources.", "LLM Evaluation"),
                    ],
                },
            ],
        },
        {
            "slug": "cloud-devops-constellation",
            "title": "Cloud Architecture, Docker & DevOps",
            "subtitle": "Containerize reliably, automate CI/CD pipelines, and scale stateless cloud services.",
            "description": "Learn Linux namespaces, multi-stage Dockerfiles, reverse proxies, zero-downtime rollouts, and observability.",
            "category": "Cloud & DevOps",
            "level": "Intermediate",
            "duration": "5 Weeks",
            "constellation_name": "Andromeda",
            "accent_color": "teal",
            "lessons": [
                ("Containers, Namespaces & Multi-Stage Dockerfiles", 22, 18, 60, "How Linux cgroups isolate processes and how multi-stage builds shrink images.", "## Core Theory: Containers Are Isolated Processes\n\nUnlike VMs that virtualize full kernels, containers share the host Linux kernel while **namespaces** isolate PIDs/network/mounts and **cgroups** cap CPU/RAM.\n\n### Multi-Stage Builds\nCompile dependencies in a builder stage, then copy only runtime artifacts into a slim final image (`distroless` or `alpine`) to shrink attack surface and pull times.", [_cp("cd1-1", "What Linux kernel feature limits CPU and memory usage for a container?", ["chroot", "cgroups (control groups)", "cron", "systemd"], 1, "cgroups enforce resource quotas while namespaces isolate visibility.", "Containers & Docker")]),
                ("CI/CD Pipelines, Testing & Artifact Signing", 20, 40, 34, "Automate lint, tests, immutable tags, and rollback-safe deploys.", "## Core Theory: Immutable Deployments\n\nBuild once, promote across staging and production using immutable digest tags instead of mutable `:latest`.", [_cp("cd2-1", "Why should production manifests avoid `:latest` image tags?", ["It is longer to type", "It is mutable and breaks reproducible rollbacks", "Docker rejects it", "It doubles CPU"], 1, "Pinning SHA digests or semantic versions guarantees exact reproducibility.", "CI/CD Pipelines")]),
                ("Load Balancing, Health Checks & Zero-Downtime", 24, 66, 56, "Design readiness vs liveness probes and graceful SIGTERM shutdown.", "## Core Theory: Readiness vs Liveness\n\n- **Readiness probe**: Tells the load balancer when a pod can accept traffic.\n- **Liveness probe**: Restarts a deadlocked process.\nAlways drain in-flight HTTP requests on `SIGTERM` before exiting!", [_cp("cd3-1", "If a service is still warming up its cache at boot, which probe should fail without killing the container?", ["Liveness probe", "Readiness probe", "DNS probe", "SSH probe"], 1, "Failing readiness removes the instance from traffic rotation without restarting it.", "Cloud Reliability")]),
                ("Observability: Logs, Metrics & Traces", 20, 86, 30, "Debug distributed latency with structured JSON logs and p99 percentiles.", "## Core Theory: Why Averages Lie in Latency\n\nAn average latency of 40ms can hide a `p99` of 4.2 seconds! Track **RED metrics** (Rate, Errors, Duration percentiles) and propagate correlation `request_id` headers.", [_cp("cd4-1", "Why do SRE teams alert on p95/p99 latency rather than mean latency?", ["Mean is impossible to compute", "Averages mask tail spikes experienced by real users", "p99 is always smaller", "Logs don't store means"], 1, "Tail percentiles expose slow outliers and lock contention.", "Observability")]),
            ],
            "exams": [
                {
                    "title": "Cloud & DevOps: Containers & CI/CD",
                    "description": "Tests Docker internals, multi-stage builds, and immutable pipelines.",
                    "duration_minutes": 15,
                    "unlock_percentage": 25,
                    "passing_score": 60,
                    "questions": [
                        ("Which isolation mechanism controls how much RAM a container can consume?", ["Namespaces", "cgroups", "iptables", "DNS"], 1, "cgroups enforce CPU/memory limits.", "Containers & Docker"),
                        ("Multi-stage Dockerfiles primarily reduce:", ["Code readability", "Final image size and unused build-tool attack surface", "RAM on host", "Network ports"], 1, "Only runtime artifacts enter the final stage.", "Containers & Docker"),
                        ("Why are immutable image digests preferred in CI/CD?", ["Faster YAML parsing", "Exact reproducibility and safe rollbacks", "Smaller JSON logs", "Free bandwidth"], 1, "Digests guarantee identical bits across environments.", "CI/CD Pipelines"),
                    ],
                },
                {
                    "title": "Cloud & DevOps: Reliability & Observability",
                    "description": "Tests probes, graceful shutdown, and p99 telemetry.",
                    "duration_minutes": 15,
                    "unlock_percentage": 75,
                    "passing_score": 60,
                    "questions": [
                        ("Which Kubernetes/cloud probe pauses traffic until warm-up completes?", ["Liveness", "Readiness", "Startup ping", "ICMP"], 1, "Readiness controls load-balancer membership.", "Cloud Reliability"),
                        ("Which percentile best captures worst-case tail user latency?", ["p50 median", "p99", "mean", "mode"], 1, "p99 captures the slowest 1% of requests.", "Observability"),
                    ],
                },
            ],
        },
        {
            "slug": "sql-databases-constellation",
            "title": "Database Systems, SQL & Query Tuning",
            "subtitle": "Master relational normalization, B-Tree indexes, ACID transactions, and EXPLAIN plans.",
            "description": "Go far beyond basic `SELECT *`. Understand B+Trees, composite index column order, MVCC isolation levels, and deadlock avoidance.",
            "category": "Databases",
            "level": "Intermediate",
            "duration": "5 Weeks",
            "constellation_name": "Draco",
            "accent_color": "amber",
            "lessons": [
                ("Relational Modeling & Normalization", 20, 18, 44, "Eliminate update anomalies with 1NF, 2NF, 3NF, and intentional denormalization.", "## Core Theory: Integrity First\n\nNormalization ensures every non-key attribute depends on *the key, the whole key, and nothing but the key* (`3NF`), preventing contradictory updates across duplicate copies.", [_cp("db1-1", "Which anomaly occurs when updating a user's email requires editing 50 order rows?", ["Update anomaly from unnormalized duplication", "Deadlock", "Phantom read", "Index bloat"], 0, "Storing user attributes in a single normalized `users` table prevents inconsistent updates.", "Normalization")]),
                ("B+Tree Indexes & Composite Order", 24, 42, 68, "Understand leftmost-prefix index scans and covering indexes.", "## Core Theory: Leftmost Prefix Rule\n\nA composite B-Tree index on `(user_id, created_at)` accelerates queries filtering by `user_id` or `(user_id, created_at)`, **not** queries filtering solely by `created_at`!", [_cp("db2-1", "An index on (department_id, salary) helps a query filtering ONLY `WHERE salary > 50000`:", ["Always via fast index seek", "Usually NOT efficiently because department_id is the leading leftmost key", "Only in SQLite", "By deleting rows"], 1, "B-Tree composite keys sort primarily by the leftmost column.", "Indexing & B-Trees")]),
                ("ACID, MVCC & Isolation Levels", 24, 68, 32, "Prevent dirty reads, lost updates, and race conditions in checkout/booking systems.", "## Core Theory: Concurrency Without Corruption\n\nModern engines like PostgreSQL use **MVCC** so readers don't block writers. Use `SELECT ... FOR UPDATE` or optimistic version columns when modifying balances or seat inventory.", [_cp("db3-1", "Which phenomenon does MVCC snapshot isolation prevent by letting readers see a consistent point-in-time snapshot?", ["Syntax errors", "Readers blocking writers and dirty reads", "Disk full", "Network latency"], 1, "MVCC preserves row versions so readers never see uncommitted writes.", "Transactions & ACID")]),
                ("Window Functions & Query Plans", 22, 86, 58, "Rank cohorts with `ROW_NUMBER()`, `RANK()`, and inspect `EXPLAIN ANALYZE`.", "## Core Theory: Analytical SQL\n\n`RANK() OVER (PARTITION BY exam_id ORDER BY score DESC)` computes leaderboards directly inside the database without slow N+1 loops!", [_cp("db4-1", "What does `EXPLAIN ANALYZE` show that `EXPLAIN` alone does not?", ["Table schema", "Actual execution runtime, loops, and real row counts from running the query", "User passwords", "Backup dates"], 1, "EXPLAIN ANALYZE executes the plan and compares estimated vs actual rows.", "Query Tuning")]),
            ],
            "exams": [
                {
                    "title": "Databases: Modeling & B-Tree Indexing",
                    "description": "Covers 3NF, composite index ordering, and scan costs.",
                    "duration_minutes": 15,
                    "unlock_percentage": 25,
                    "passing_score": 60,
                    "questions": [
                        ("In 3NF, every non-key attribute depends:", ["On another non-key column", "Only on the primary key", "On row insert order", "On column length"], 1, "3NF eliminates transitive dependencies.", "Normalization"),
                        ("For an index on `(a, b, c)`, which filter uses the leftmost prefix best?", ["WHERE c = 5", "WHERE b = 2 AND c = 5", "WHERE a = 1 AND b = 2", "WHERE b = 2"], 2, "Leading columns `(a, b)` match the B-Tree sort prefix.", "Indexing & B-Trees"),
                    ],
                },
                {
                    "title": "Databases: ACID, MVCC & Window SQL",
                    "description": "Covers isolation, locking, and analytical window functions.",
                    "duration_minutes": 15,
                    "unlock_percentage": 75,
                    "passing_score": 60,
                    "questions": [
                        ("Which window function ranks rows within partitions while leaving gaps after ties?", ["ROW_NUMBER()", "RANK()", "DENSE_RANK()", "SUM()"], 1, "RANK() assigns 1, 1, 3 on ties; DENSE_RANK() assigns 1, 1, 2.", "Query Tuning"),
                        ("Which command shows actual runtime timings and row counts for a SQL query?", ["DESCRIBE", "EXPLAIN ANALYZE", "SHOW TABLES", "VACUUM"], 1, "EXPLAIN ANALYZE runs the statement and measures actual timings.", "Query Tuning"),
                    ],
                },
            ],
        },
        {
            "slug": "cybersecurity-constellation",
            "title": "Cybersecurity, Cryptography & Ethical Defense",
            "subtitle": "Defend web apps against OWASP Top 10, master TLS/JWT, and think like a security engineer.",
            "description": "Learn practical threat modeling, injection prevention, asymmetric cryptography, secure session architecture, and incident triage.",
            "category": "Cybersecurity",
            "level": "Intermediate",
            "duration": "5 Weeks",
            "constellation_name": "Perseus",
            "accent_color": "magenta",
            "lessons": [
                ("Threat Modeling & Least Privilege", 20, 20, 62, "Identify trust boundaries, STRIDE threats, and blast-radius limits.", "## Core Theory: Assume Breach, Limit Blast Radius\n\nEvery input crossing a trust boundary is untrusted. Enforce **Least Privilege** so a compromised service cannot read unrelated secrets or drop production tables.", [_cp("sec1-1", "What does the Principle of Least Privilege require?", ["Giving admins extra passwords", "Granting every user and service only the minimum permissions needed for its job", "Disabling logging", "Encrypting CSS"], 1, "Minimizing permissions shrinks attack blast radius.", "Threat Modeling")]),
                ("OWASP Top 10: SQLi, XSS & CSRF", 24, 46, 30, "Why parameterized queries and CSP neutralize injection attacks.", "## Core Theory: Separate Code From Data\n\nSQL Injection and XSS happen when untrusted data is concatenated into an interpreter (SQL parser or HTML DOM). Always use **parameterized queries** and framework auto-escaping.", [_cp("sec2-1", "What completely defeats classic SQL Injection?", ["Hiding the endpoint URL", "Parameterized queries / prepared statements", "Using POST instead of GET", "Minifying JS"], 1, "Bound parameters are never parsed as executable SQL syntax.", "Web App Defense")]),
                ("Applied Cryptography: Hashing, HMAC & TLS", 24, 70, 56, "Distinguish encryption, hashing, signing, and key exchange.", "## Core Theory: Don't Confuse Hashing With Encryption\n\n- **Encryption (AES/RSA)**: Reversible with a key -> confidentiality.\n- **Hashing (SHA-256 / bcrypt)**: One-way -> integrity or password storage.\n- **HMAC / Signatures**: Verify both integrity and authenticity.", [_cp("sec3-1", "Which cryptographic primitive verifies that a webhook payload was genuinely sent by the partner and not tampered with?", ["Base64 encoding", "HMAC signature verified with shared secret", "MD5 without key", "Gzip"], 1, "HMAC binds message integrity to a secret key.", "Cryptography")]),
                ("Secure File Uploads & Auth Hardening", 20, 88, 34, "Prevent path traversal, MIME spoofing, and credential stuffing.", "## Core Theory: Never Trust Filenames\n\nStrip directory segments (`Path(name).name`), validate magic bytes (e.g. `%PDF`), enforce strict byte caps, and generate random storage filenames.", [_cp("sec4-1", "Why must servers strip directory paths from uploaded filenames?", ["To make names prettier", "To prevent `../../` path traversal overwrites outside the upload folder", "To compress PDFs", "To fix UTF-8"], 1, "Path traversal can overwrite critical system or app files if raw filenames are joined.", "Web App Defense")]),
            ],
            "exams": [
                {
                    "title": "Cybersecurity: Threat Modeling & OWASP Defense",
                    "description": "Tests injection prevention, path traversal, and least privilege.",
                    "duration_minutes": 15,
                    "unlock_percentage": 25,
                    "passing_score": 60,
                    "questions": [
                        ("What separates user input from SQL command syntax reliably?", ["Regex blacklisting quotes", "Parameterized prepared statements", "Base64 encoding", "Client-side validation only"], 1, "Prepared statements bind data parameters safely.", "Web App Defense"),
                        ("Stripping `../` and renaming uploaded files prevents:", ["XSS", "Path traversal overwrites", "DDoS", "CORS"], 1, "Sanitized random names stop directory escape attacks.", "Web App Defense"),
                    ],
                },
                {
                    "title": "Cybersecurity: Cryptography & Auth",
                    "description": "Tests hashing vs encryption, HMAC, and secure tokens.",
                    "duration_minutes": 15,
                    "unlock_percentage": 75,
                    "passing_score": 60,
                    "questions": [
                        ("Which operation is intentionally ONE-WAY?", ["AES-GCM", "Password hashing with bcrypt", "RSA decryption", "Base64"], 1, "Passwords should never be decryptable.", "Cryptography"),
                        ("What does an HMAC prove that a plain SHA-256 checksum cannot?", ["File size", "Authenticity using a secret key", "Compression ratio", "Encoding"], 1, "Anyone can recompute plain SHA-256; only key holders can forge valid HMAC.", "Cryptography"),
                    ],
                },
            ],
        },
        {
            "slug": "system-design-constellation",
            "title": "System Design & Distributed Scalability",
            "subtitle": "Architect caches, message queues, rate limiters, and resilient distributed services.",
            "description": "Think like a senior architect: back-of-the-envelope capacity math, CAP theorem tradeoffs, consistent hashing, and async event queues.",
            "category": "System Design",
            "level": "Advanced",
            "duration": "6 Weeks",
            "constellation_name": "Pegasus",
            "accent_color": "violet",
            "lessons": [
                ("Capacity Math, Latency Numbers & Bottlenecks", 22, 20, 48, "Estimate QPS, storage, bandwidth, and read/write ratios before coding.", "## Core Theory: Read-Heavy vs Write-Heavy\n\nA 100:1 read-heavy feed scales via CDN + Redis caching + read replicas; a write-heavy telemetry ingest scales via partitioning and append-only logs.", [_cp("sd1-1", "Which strategy best relieves database pressure for a 100:1 read-heavy public profile API?", ["Adding more foreign keys", "Cache-aside Redis layer + HTTP caching", "Removing indexes", "Synchronous emails"], 1, "Caching hot reads slashes DB QPS dramatically.", "Scalability & Caching")]),
                ("Caching Strategies & Stampede Prevention", 24, 44, 28, "Master Cache-Aside, Write-Through, TTL jitter, and singleflight locks.", "## Core Theory: Avoiding Thundering Herds\n\nWhen a popular key expires simultaneously across 10,000 workers, all hit the DB at once. Add **random TTL jitter** and **singleflight coalescing**.", [_cp("sd2-1", "Why add random jitter to cache expiration TTLs?", ["To save memory", "To prevent thousands of keys from expiring simultaneously and overwhelming the DB", "To encrypt keys", "To sort values"], 1, "Staggered expirations smooth database refresh load.", "Scalability & Caching")]),
                ("Consistent Hashing, Sharding & CAP Theorem", 26, 68, 66, "Partition data horizontally without massive key reshuffling.", "## Core Theory: CAP Under Network Partitions\n\nWhen a network partition (`P`) occurs, distributed systems choose **Consistency (`CP`)** (reject stale writes/reads) or **Availability (`AP`)** (serve best-effort data and reconcile later).", [_cp("sd3-1", "What problem does Consistent Hashing solve compared to `hash(key) % N`?", ["SQL syntax", "Adding or removing a shard only remaps ~1/N keys instead of nearly all keys", "TLS handshakes", "Password hashing"], 1, "Hash rings minimize cache/shard invalidation on scaling events.", "Distributed Systems")]),
                ("Message Queues, Idempotency & Rate Limiters", 24, 86, 36, "Decouple slow jobs with queues and guarantee safe retries.", "## Core Theory: Idempotent Consumers\n\nDistributed queues deliver *at-least-once*. Attach an `idempotency_key` to payments/emails so duplicate retries execute safely once!", [_cp("sd4-1", "Why do payment and webhook consumers require idempotency keys?", ["For prettier JSON", "At-least-once delivery means retries can happen; idempotency prevents double charges", "To skip auth", "To speed up DNS"], 1, "Idempotency makes retries safe.", "Queues & Reliability")]),
            ],
            "exams": [
                {
                    "title": "System Design: Caching & Scalability",
                    "description": "Tests capacity ratios, caching patterns, and stampede protection.",
                    "duration_minutes": 15,
                    "unlock_percentage": 25,
                    "passing_score": 60,
                    "questions": [
                        ("In Cache-Aside, what happens on a cache miss?", ["Return 500", "Read from DB, populate cache, return value", "Flush all keys", "Skip response"], 1, "App checks cache first, falls back to DB on miss, and populates cache.", "Scalability & Caching"),
                        ("TTL jitter primarily prevents:", ["SQL injection", "Cache stampede / thundering herd", "Memory leaks", "XSS"], 1, "Jitter spreads out expirations.", "Scalability & Caching"),
                    ],
                },
                {
                    "title": "System Design: Distributed Data & Queues",
                    "description": "Tests CAP theorem, consistent hashing, and idempotency.",
                    "duration_minutes": 15,
                    "unlock_percentage": 75,
                    "passing_score": 60,
                    "questions": [
                        ("Consistent hashing minimizes key movement when:", ["Queries use JOIN", "Cluster nodes are added or removed", "Passwords change", "JSON shrinks"], 1, "Only adjacent ring segments move.", "Distributed Systems"),
                        ("Why must at-least-once queue consumers be idempotent?", ["Retries can deliver the same message more than once", "Queues delete keys randomly", "HTTP requires it", "Databases lack primary keys"], 0, "Idempotent processing prevents duplicate side effects.", "Queues & Reliability"),
                    ],
                },
            ],
        },
    ]

    created_courses = []
    for c_data in courses_spec:
        course = Course(
            slug=c_data["slug"],
            title=c_data["title"],
            subtitle=c_data["subtitle"],
            description=c_data["description"],
            category=c_data["category"],
            level=c_data["level"],
            duration=c_data["duration"],
            constellation_name=c_data["constellation_name"],
            accent_color=c_data["accent_color"],
            instructor_id=instructor.id,
            is_published=True,
        )
        db.add(course)
        db.flush()

        lessons_objs = []
        for idx, (l_title, mins, sx, sy, summary, md, cps) in enumerate(c_data["lessons"], start=1):
            lesson = Lesson(
                course_id=course.id,
                title=l_title,
                order_index=idx,
                duration_minutes=mins,
                summary=summary,
                content_markdown=md,
                checkpoints=cps,
                star_x=sx,
                star_y=sy,
            )
            db.add(lesson)
            lessons_objs.append(lesson)
        db.flush()

        exams_objs = []
        for ex_data in c_data["exams"]:
            exam = Exam(
                course_id=course.id,
                title=ex_data["title"],
                description=ex_data["description"],
                duration_minutes=ex_data["duration_minutes"],
                unlock_percentage=ex_data["unlock_percentage"],
                passing_score=ex_data["passing_score"],
                max_attempts=5,
                is_published=True,
            )
            db.add(exam)
            db.flush()
            for q_idx, (prompt, options, corr, expl, topic) in enumerate(ex_data["questions"], start=1):
                db.add(
                    Question(
                        exam_id=exam.id,
                        prompt=prompt,
                        options=options,
                        correct_index=corr,
                        explanation=expl,
                        topic=topic,
                        points=1,
                        order_index=q_idx,
                    )
                )
            exams_objs.append(exam)
        db.flush()
        created_courses.append((course, lessons_objs, exams_objs))

    # 3. Five Internships
    internships = [
        Internship(
            title="Software Engineering Intern (Python & FastAPI)",
            company="NebulaForge Labs",
            domain="Web Engineering",
            location="Remote (India)",
            is_remote=True,
            duration="3 Months",
            stipend="₹22,000 / month",
            stipend_amount=22000,
            description="Design resilient FastAPI microservices, optimize SQL queries, and ship automated pytest suites.",
            requirements=["Strong Python & REST API fundamentals", "SQL & Git experience", "ASTRALENS Web/DSA track"],
            skills=["Python", "FastAPI", "SQL", "Pytest"],
            deadline="2026-12-30",
            is_open=True,
        ),
        Internship(
            title="Data Analytics & BI Intern",
            company="Luminos Telemetry",
            domain="Data Analytics",
            location="Bengaluru / Hybrid",
            is_remote=False,
            duration="6 Months",
            stipend="₹25,000 / month",
            stipend_amount=25000,
            description="Clean telemetry streams, uncover user cohorts with Pandas, and craft crisp executive dashboards.",
            requirements=["Pandas, NumPy, and SQL proficiency", "Clear storytelling with metrics"],
            skills=["Python", "Pandas", "NumPy", "Data Visualization"],
            deadline="2027-01-15",
            is_open=True,
        ),
        Internship(
            title="Applied AI Engineering Intern",
            company="AstraMind Systems",
            domain="Artificial Intelligence",
            location="Remote",
            is_remote=True,
            duration="4 Months",
            stipend="₹30,000 / month",
            stipend_amount=30000,
            description="Build evaluation harnesses, retrieval pipelines, and grounded ML workflows.",
            requirements=["Python ML pipelines", "Understanding of F1, precision/recall & evals"],
            skills=["Python", "Scikit-Learn", "LLM Evals", "APIs"],
            deadline="2027-01-20",
            is_open=True,
        ),
        Internship(
            title="Cloud & DevOps Engineering Intern",
            company="Stratos Cloudworks",
            domain="Cloud & DevOps",
            location="Remote",
            is_remote=True,
            duration="4 Months",
            stipend="₹26,000 / month",
            stipend_amount=26000,
            description="Optimize multi-stage Docker builds, GitHub Actions CI/CD, and observability dashboards.",
            requirements=["Linux & Docker fundamentals", "Interest in CI/CD reliability"],
            skills=["Docker", "CI/CD", "Linux", "Observability"],
            deadline="2027-01-28",
            is_open=True,
        ),
        Internship(
            title="Application Security Intern",
            company="Sentinel Shield Corp",
            domain="Cybersecurity",
            location="Hyderabad / Hybrid",
            is_remote=False,
            duration="3 Months",
            stipend="₹24,000 / month",
            stipend_amount=24000,
            description="Perform threat modeling, OWASP code reviews, and API security hardening.",
            requirements=["OWASP Top 10 knowledge", "Understanding of auth & cryptography"],
            skills=["OWASP", "Threat Modeling", "HMAC/JWT", "Python"],
            deadline="2027-02-05",
            is_open=True,
        ),
    ]
    db.add_all(internships)
    db.flush()

    # 4. Demo Student Progress + Checkpoints + Peer Leaderboard Attempts
    dsa_course, dsa_lessons, dsa_exams = created_courses[0]
    db.add(
        Enrollment(
            user_id=student.id,
            course_id=dsa_course.id,
            progress_pct=100.0,
            enrolled_at=now - timedelta(days=18),
            completed_at=now - timedelta(days=2),
        )
    )
    for l in dsa_lessons:
        cp_res = {}
        for cp in l.checkpoints:
            cp_res[cp["id"]] = {
                "selected": cp["correct_index"],
                "correct_index": cp["correct_index"],
                "is_correct": True,
                "topic": cp["topic"],
                "explanation": cp["explanation"],
            }
        db.add(
            LessonProgress(
                user_id=student.id,
                lesson_id=l.id,
                completed=True,
                notes=f"Key insight from {l.title}: focus on invariants and edge cases.",
                checkpoint_results=cp_res,
                completed_at=now - timedelta(days=3),
            )
        )

    da_course, da_lessons, da_exams = created_courses[1]
    db.add(
        Enrollment(
            user_id=student.id,
            course_id=da_course.id,
            progress_pct=60.0,
            enrolled_at=now - timedelta(days=9),
        )
    )
    for idx_l, l in enumerate(da_lessons[:3]):
        cp_res = {}
        for cp in l.checkpoints:
            # Make lesson 3's checkpoint wrong so Naina sees a live weak topic in Lesson Player too!
            picked = (cp["correct_index"] + 1) % len(cp["options"]) if idx_l == 2 else cp["correct_index"]
            cp_res[cp["id"]] = {
                "selected": picked,
                "correct_index": cp["correct_index"],
                "is_correct": picked == cp["correct_index"],
                "topic": cp["topic"],
                "explanation": cp["explanation"],
            }
        db.add(
            LessonProgress(
                user_id=student.id,
                lesson_id=l.id,
                completed=True,
                notes="Verify join keys & dtypes before aggregations.",
                checkpoint_results=cp_res,
                completed_at=now - timedelta(days=1),
            )
        )

    fs_course, fs_lessons, _ = created_courses[2]
    db.add(
        Enrollment(
            user_id=student.id,
            course_id=fs_course.id,
            progress_pct=20.0,
            enrolled_at=now - timedelta(days=4),
        )
    )
    db.add(
        LessonProgress(
            user_id=student.id,
            lesson_id=fs_lessons[0].id,
            completed=True,
            notes="Discriminated unions make state machines impossible to misuse.",
            completed_at=now - timedelta(days=2),
        )
    )
    db.flush()

    db.add(Enrollment(user_id=peer1.id, course_id=dsa_course.id, progress_pct=80.0, enrolled_at=now - timedelta(days=12)))
    db.add(Enrollment(user_id=peer1.id, course_id=fs_course.id, progress_pct=100.0, enrolled_at=now - timedelta(days=14), completed_at=now - timedelta(days=1)))
    db.add(Enrollment(user_id=peer2.id, course_id=dsa_course.id, progress_pct=100.0, enrolled_at=now - timedelta(days=15)))
    db.add(Enrollment(user_id=peer3.id, course_id=da_course.id, progress_pct=80.0, enrolled_at=now - timedelta(days=10)))
    db.add(Enrollment(user_id=peer4.id, course_id=da_course.id, progress_pct=60.0, enrolled_at=now - timedelta(days=8)))

    q_ex1 = db.query(Question).filter(Question.exam_id == dsa_exams[0].id).order_by(Question.order_index).all()
    ans_naina_1 = {str(q.id): (q.correct_index if i < 4 else (q.correct_index + 1) % len(q.options)) for i, q in enumerate(q_ex1)}
    db.add(Attempt(user_id=student.id, exam_id=dsa_exams[0].id, answers=ans_naina_1, score_pct=80.0, correct_count=4, total_questions=len(q_ex1), passed=True, time_taken_seconds=410, submitted_at=now - timedelta(days=5)))
    db.add(Attempt(user_id=peer2.id, exam_id=dsa_exams[0].id, answers={str(q.id): q.correct_index for q in q_ex1}, score_pct=100.0, correct_count=5, total_questions=5, passed=True, time_taken_seconds=360, submitted_at=now - timedelta(days=6)))
    db.add(Attempt(user_id=peer1.id, exam_id=dsa_exams[0].id, answers=ans_naina_1, score_pct=60.0, correct_count=3, total_questions=5, passed=True, time_taken_seconds=510, submitted_at=now - timedelta(days=4)))
    db.add(Attempt(user_id=peer3.id, exam_id=dsa_exams[0].id, answers={}, score_pct=40.0, correct_count=2, total_questions=5, passed=False, time_taken_seconds=620, submitted_at=now - timedelta(days=3)))

    q_ex2 = db.query(Question).filter(Question.exam_id == dsa_exams[1].id).order_by(Question.order_index).all()
    db.add(Attempt(user_id=student.id, exam_id=dsa_exams[1].id, answers={str(q.id): q.correct_index for q in q_ex2}, score_pct=100.0, correct_count=len(q_ex2), total_questions=len(q_ex2), passed=True, time_taken_seconds=490, submitted_at=now - timedelta(days=2)))
    db.add(Attempt(user_id=peer2.id, exam_id=dsa_exams[1].id, answers={str(q.id): q.correct_index for q in q_ex2}, score_pct=80.0, correct_count=4, total_questions=5, passed=True, time_taken_seconds=540, submitted_at=now - timedelta(days=3)))
    db.add(Attempt(user_id=peer1.id, exam_id=dsa_exams[1].id, answers={}, score_pct=60.0, correct_count=3, total_questions=5, passed=True, time_taken_seconds=680, submitted_at=now - timedelta(days=2)))

    q_da1 = db.query(Question).filter(Question.exam_id == da_exams[0].id).order_by(Question.order_index).all()
    ans_da1 = {str(q.id): (q.correct_index if i < 2 else (q.correct_index + 1) % len(q.options)) for i, q in enumerate(q_da1)}
    db.add(Attempt(user_id=student.id, exam_id=da_exams[0].id, answers=ans_da1, score_pct=50.0, correct_count=2, total_questions=len(q_da1), passed=False, time_taken_seconds=385, submitted_at=now - timedelta(hours=18)))
    db.add(Attempt(user_id=peer3.id, exam_id=da_exams[0].id, answers={str(q.id): q.correct_index for q in q_da1}, score_pct=100.0, correct_count=4, total_questions=4, passed=True, time_taken_seconds=300, submitted_at=now - timedelta(days=1)))
    db.add(Attempt(user_id=peer4.id, exam_id=da_exams[0].id, answers=ans_da1, score_pct=75.0, correct_count=3, total_questions=4, passed=True, time_taken_seconds=350, submitted_at=now - timedelta(days=1)))

    # Certificates
    db.add(Certificate(certificate_code="AST-2026-STAR01", user_id=student.id, course_id=dsa_course.id, final_score=90.0, issued_at=now - timedelta(days=2), revoked=False))
    db.add(Certificate(certificate_code="AST-2026-NOVA02", user_id=peer1.id, course_id=fs_course.id, final_score=88.5, issued_at=now - timedelta(days=1), revoked=False))

    # Application
    db.add(
        Application(
            user_id=student.id,
            internship_id=internships[0].id,
            status="shortlisted",
            cover_note="Built FastAPI and Python DSA projects; excited to contribute to NebulaForge Labs.",
            resume_filename="Naina_Kumari_Resume.pdf",
            resume_path="seed-placeholder",
            applied_at=now - timedelta(days=3),
            updated_at=now - timedelta(days=1),
        )
    )

    # Doubt Sessions
    db.add_all([
        DoubtSession(
            user_id=student.id,
            course_id=da_course.id,
            topic="GroupBy & Joins",
            question="When chaining groupby().agg() with multi-level columns, how do I cleanly flatten column names before merging?",
            mode="live_session",
            preferred_slot="Today · 7:00 PM IST",
            status="live",
            meeting_link="https://meet.astralens.edu/lyra-doubt-room",
            mentor_reply="Live room is open! Quick tip: pass named tuples like `.agg(avg_score=('score', 'mean'))` so columns stay flat.",
            replied_by_name="Prof. Aarav Mehta",
            created_at=now - timedelta(hours=4),
        ),
        DoubtSession(
            user_id=student.id,
            course_id=dsa_course.id,
            topic="Arrays & Hashing",
            question="Why does list slicing arr[a:b] take O(k) instead of O(1) in Python?",
            mode="qa_thread",
            preferred_slot="Async Q&A",
            status="resolved",
            meeting_link="",
            mentor_reply="Python lists copy k object pointers into a brand-new list object on slice. Use `memoryview` on bytes or pass `(start, end)` indices to keep O(1) space/time.",
            replied_by_name="Prof. Aarav Mehta",
            created_at=now - timedelta(days=2),
        ),
        DoubtSession(
            user_id=peer1.id,
            course_id=fs_course.id,
            topic="JWT Auth & Security",
            question="How should refresh tokens rotate cleanly without forcing mobile users to re-login?",
            mode="live_session",
            preferred_slot="Tomorrow · 5:30 PM IST",
            status="scheduled",
            meeting_link="https://meet.astralens.edu/cassiopeia-office-hours",
            mentor_reply="",
            replied_by_name="",
            created_at=now - timedelta(hours=6),
        ),
    ])

    # Notifications
    db.add_all([
        Notification(
            user_id=student.id,
            title="Live Doubt Room Open!",
            message="Prof. Aarav Mehta opened your live doubt room for 'GroupBy & Joins'.",
            type="info",
            link="/portal/doubts",
            is_read=False,
            created_at=now - timedelta(hours=2),
        ),
        Notification(
            user_id=student.id,
            title="Ranked #1 of 3 on Python DSA Test 2!",
            message="You scored 100% and unlocked certificate AST-2026-STAR01.",
            type="certificate",
            link="/portal/certificates",
            is_read=False,
            created_at=now - timedelta(days=2),
        ),
        Notification(
            user_id=admin.id,
            title="New Public Registration Request",
            message="Arjun Malhotra (arjun.public@college.edu · AEC-2026-EC077) awaits Admin approval.",
            type="info",
            link="/admin",
            is_read=False,
            created_at=now - timedelta(minutes=25),
        ),
    ])

    db.add(
        SupportTicket(
            user_id=student.id,
            subject="Adding GitHub portfolio link to certificate verification",
            category="Certificates",
            message="Will my public profile show alongside verified certificates?",
            status="resolved",
            admin_reply="Yes! Toggle Public Profile in your Profile settings and your verified credentials remain discoverable.",
        )
    )

    db.commit()


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    try:
        run_seed(session)
        print("ASTRALENS database seeded with 8 courses and checkpoints successfully.")
    finally:
        session.close()
