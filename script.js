/* ============================================================
   C# QUEST — Level Up Your C# Programming Skills!
   script.js  ·  vanilla JavaScript · no frameworks · no backend
   Contents:
     1.  Config & constants
     2.  Category definitions
     3.  Question bank (120 original C# questions)
     4.  Persistence (localStorage) + profile/XP/levels
     5.  Achievements
     6.  Utilities (shuffle, dom, toast, confetti)
     7.  Navigation / view router
     8.  Rendering: home, categories, achievements, leaderboard
     9.  Quiz engine (timer, scoring, streak, explanation)
    10.  Results & review
    11.  Boot
   ============================================================ */
(function () {
  "use strict";

  /* =========================================================
     1. CONFIG & CONSTANTS
     ========================================================= */
  var STORAGE_KEY = "csquest.save.v1";
  var QUESTIONS_PER_QUIZ = 10;
  var SECONDS_PER_QUESTION = 20;
  var POINTS_PER_CORRECT = 10;
  var STREAK_BONUS_XP = 2;
  var STREAK_BONUS_CAP = 10;
  var COMPLETION_BONUS_XP = 20;
  var UNLOCK_ACCURACY = 70;
  var LB_MAX = 50;

  /* =========================================================
     2. CATEGORY DEFINITIONS
     ========================================================= */
  var CATEGORIES = [
    { id: "fundamentals", name: "C# Fundamentals", icon: "{ }", desc: "Syntax, entry points, namespaces and the .NET basics." },
    { id: "variables", name: "Variables and Data Types", icon: "int", desc: "Value types, references, literals and conversions." },
    { id: "operators", name: "Operators and Expressions", icon: "+=", desc: "Arithmetic, logical, comparison and assignment operators." },
    { id: "conditionals", name: "Conditional Statements", icon: "if", desc: "if, else, else-if chains and switch statements." },
    { id: "loops", name: "Loops", icon: "for", desc: "for, while, do-while, foreach and loop control." },
    { id: "arrays", name: "Arrays", icon: "[ ]", desc: "Declaring, indexing, iterating and jagged arrays." },
    { id: "methods", name: "Methods and Functions", icon: "( )", desc: "Parameters, return values, overloading and ref/out." },
    { id: "oop", name: "Object-Oriented Programming", icon: "OOP", desc: "Inheritance, polymorphism, abstraction and interfaces." },
    { id: "classes", name: "Classes and Objects", icon: "new", desc: "Blueprints, instances, constructors and members." },
    { id: "exceptions", name: "Exception Handling", icon: "try", desc: "try, catch, finally, throw and common exceptions." }
  ];

  /* =========================================================
     3. QUESTION BANK
     Convention: for every question, options[0] is the CORRECT
     answer. Options are shuffled at runtime so positions vary.
     Fields: q = question, code = optional snippet, o = options,
             e = explanation.
     ========================================================= */
  var QUESTION_BANK = {
    fundamentals: [
      { q: "Which keyword declares a compile-time constant whose value cannot change?", o: ["const", "static", "var", "let"], e: "const declares a constant that must be assigned at declaration and can never be reassigned." },
      { q: "Which method is the entry point of a C# console application?", o: ["Main", "Start", "Init", "Run"], e: "Execution begins at the static Main method, conventionally written as static void Main(string[] args)." },
      { q: "What is the standard file extension for a C# source file?", o: [".cs", ".csharp", ".csx", ".cls"], e: "C# source code is stored in files with the .cs extension." },
      { q: "Which symbols start a single-line comment in C#?", o: ["//", "/*", "#", "--"], e: "// begins a single-line comment; /* ... */ is used for multi-line comments." },
      { q: "Which namespace must be referenced to use Console.WriteLine?", o: ["System", "Console", "IO", "Text"], e: "Console lives in the System namespace, so a using System; directive (or full name System.Console) is required." },
      { q: "What does CLR stand for in the .NET platform?", o: ["Common Language Runtime", "Compiled Language Renderer", "Core Library Reference", "Common Library Router"], e: "The Common Language Runtime is the virtual machine that executes .NET programs." },
      { q: "Which of these is a valid C# identifier (variable name)?", o: ["_totalScore", "2ndPlace", "my-value", "class"], e: "Identifiers may start with a letter or underscore and contain letters/digits/underscore; they cannot start with a digit or contain hyphens, and cannot be keywords." },
      { q: "What is the default value of an uninitialized bool field?", o: ["false", "true", "null", "0"], e: "Boolean fields default to false; numeric fields default to 0 and reference types default to null." },
      { q: "Which tool is the C# command-line compiler provided by .NET?", o: ["csc", "javac", "clang", "gcc"], e: "csc.exe is the C# compiler; the dotnet CLI typically invokes it through dotnet build." },
      { q: "Which keyword is used to declare a namespace?", o: ["namespace", "package", "module", "import"], e: "The namespace keyword groups related types; package and import are not C# keywords." },
      { q: "What does Console.ReadLine() return?", o: ["A string", "An int", "A char", "A bool"], e: "ReadLine always returns a string (or null at end of input); you must convert it to use numeric values." },
      { q: "Which of the following correctly writes text to the console without a trailing newline?", o: ["Console.Write(\"Hi\");", "Console.Print(\"Hi\");", "Console.Output(\"Hi\");", "Console.Log(\"Hi\");"], e: "Console.Write writes without a newline, while Console.WriteLine appends a line break." }
    ],
    variables: [
      { q: "Which data type stores a 32-bit signed integer?", o: ["int", "short", "long", "byte"], e: "int is a 32-bit signed integer; short is 16-bit, long is 64-bit and byte is an 8-bit unsigned value." },
      { q: "Which type is best suited for money values that need high decimal precision?", o: ["decimal", "double", "float", "int"], e: "decimal has 28-29 significant digits and avoids the binary rounding errors of float/double, making it ideal for financial data." },
      { q: "How many bytes does a double occupy in C#?", o: ["8 bytes", "4 bytes", "2 bytes", "16 bytes"], e: "double is a 64-bit (8-byte) IEEE 754 floating-point type; float is 4 bytes." },
      { q: "Which keyword lets the compiler infer a local variable's type at compile time?", o: ["var", "dynamic", "object", "auto"], e: "var infers the type from the assigned expression; it is still statically typed and must be initialized." },
      { q: "Which type can hold only the values true or false?", o: ["bool", "bit", "char", "int"], e: "bool represents Boolean values true and false." },
      { q: "Which type represents a single Unicode UTF-16 character?", o: ["char", "string", "byte", "varchar"], e: "char holds a single 16-bit Unicode character, written with single quotes such as 'A'." },
      { q: "What is the default value of an uninitialized int field?", o: ["0", "1", "null", "-1"], e: "Numeric value-type fields default to 0 when an object is created." },
      { q: "Which suffix marks an integer literal as a long?", o: ["L", "I", "D", "F"], e: "Appending L (or l) makes a literal a long, for example long x = 5000000000L;" },
      { q: "Which type is used to store a sequence of text characters?", o: ["string", "char[]", "text", "varchar"], e: "string is an immutable reference type holding a sequence of UTF-16 characters." },
      { q: "Which conversion happens implicitly (without a cast)?", o: ["int to long", "long to int", "double to int", "string to int"], e: "Widening conversions such as int to long happen automatically because no data can be lost." },
      { q: "What is the valid range of the byte data type?", o: ["0 to 255", "-128 to 127", "0 to 65535", "-32768 to 32767"], e: "byte is an 8-bit unsigned integer ranging from 0 to 255." },
      { q: "Which declaration creates a nullable integer that may also hold null?", o: ["int? x;", "int x?;", "nullable int x;", "int x = null;"], e: "The ? suffix on a value type produces a Nullable<T>, so int? can be an int or null." }
    ],
    operators: [
      { q: "What does the % operator compute?", o: ["The remainder of a division", "A percentage", "The power of a number", "The average"], e: "% is the modulus operator and returns the remainder, e.g. 7 % 3 equals 1." },
      { q: "What is the value of 7 / 2 when both operands are int?", o: ["3", "3.5", "4", "2"], e: "Integer division discards the fractional part, so 7 / 2 equals 3." },
      { q: "Which operator increases a numeric variable by 1?", o: ["++", "--", "+=", "**"], e: "The increment operator ++ adds 1; -- decrements by 1." },
      { q: "What does the && operator represent?", o: ["Logical AND", "Bitwise OR", "Logical OR", "Assignment"], e: "&& is the short-circuit logical AND, true only when both operands are true." },
      { q: "Which operator tests two values for equality?", o: ["==", "=", "!=", "==="], e: "== compares values for equality; a single = is assignment, and C# has no === operator." },
      { q: "What does the conditional (ternary) operator ? : do?", o: ["Returns one of two values based on a condition", "Loops twice", "Swaps two variables", "Casts a value"], e: "condition ? a : b evaluates to a when the condition is true and b otherwise." },
      { q: "What is the result of 5 > 3 && 2 > 4?", o: ["false", "true", "0", "null"], e: "5 > 3 is true but 2 > 4 is false; true && false is false." },
      { q: "What does the += operator do?", o: ["Adds the right operand to the left and stores the result", "Compares two values", "Increments by two", "Assigns and returns a bool"], e: "x += 5 is shorthand for x = x + 5." },
      { q: "What is the value of 2 + 3 * 2?", o: ["8", "10", "12", "7"], e: "Multiplication has higher precedence than addition, so 3 * 2 = 6 and 2 + 6 = 8." },
      { q: "What does the ! operator do?", o: ["Inverts a Boolean value", "Negates a number", "Throws an error", "Copies a value"], e: "! is the logical NOT operator: !true is false and !false is true." },
      { q: "Which operator has higher precedence?", o: ["* (multiplication)", "+ (addition)", "= (assignment)", "? (ternary)"], e: "Multiplicative operators bind tighter than additive operators, which bind tighter than assignment." },
      { q: "What does the null-coalescing operator ?? return?", o: ["The right operand when the left operand is null", "The left operand when it is null", "Always the left operand", "A Boolean"], e: "a ?? b evaluates to a unless a is null, in which case it evaluates to b." }
    ],
    conditionals: [
      { q: "Which statement runs a block only when a condition is true?", o: ["if", "switch", "while", "for"], e: "The if statement executes its block when the Boolean condition evaluates to true." },
      { q: "Which statement selects among several constant cases?", o: ["switch", "if", "foreach", "using"], e: "switch compares one expression against multiple constant case labels." },
      { q: "Which keyword is normally used to end a switch case in C#?", o: ["break", "stop", "exit", "end"], e: "Each case must end with break, goto, return or throw; C# does not allow implicit fall-through." },
      { q: "When does an else block execute?", o: ["When the matching if condition is false", "When the if condition is true", "Always", "Never"], e: "else supplies the alternative path taken when the if condition is false." },
      { q: "What is the purpose of the default label in a switch statement?", o: ["It runs when no case matches", "It runs first", "It throws an exception", "It resets the switch"], e: "default handles values that do not match any case label." },
      { q: "Can a switch statement in C# switch on a string value?", o: ["Yes, string is a valid switch type", "No, only integers", "No, only enums", "Only with a cast"], e: "C# allows switch on string, char, bool, enum and integral types." },
      { q: "Which is the correct syntax for the conditional operator?", o: ["condition ? valueIfTrue : valueIfFalse", "condition : valueIfTrue ? valueIfFalse", "condition ?? valueIfTrue : valueIfFalse", "condition -> valueIfTrue : valueIfFalse"], e: "The ternary operator uses ? and : separators, e.g. max = a > b ? a : b;" },
      { q: "Which construct is best when comparing one variable against many constant values?", o: ["switch", "while", "try", "foreach"], e: "switch keeps many constant comparisons readable and organized." },
      { q: "What will this code print?", code: "if (5 % 2 == 1)\n    Console.Write(\"odd\");\nelse\n    Console.Write(\"even\");", o: ["odd", "even", "1", "0"], e: "5 % 2 is 1, so the condition is true and \"odd\" is printed." },
      { q: "Which operator combines two conditions so both must be true?", o: ["&&", "||", "|", "^"], e: "&& is logical AND and yields true only when both operands are true." },
      { q: "What is an if statement written inside another if statement called?", o: ["A nested if", "A switch", "A loop", "A ternary"], e: "Placing one if inside another produces a nested if, useful for layered conditions." },
      { q: "In an if / else-if / else chain, which block runs?", o: ["The first block whose condition is true", "All blocks whose conditions are true", "Only the else block", "The last block always"], e: "Conditions are evaluated top to bottom and only the first true branch executes." }
    ],
    loops: [
      { q: "Which loop checks its condition before executing the body?", o: ["while", "do-while", "switch", "foreach"], e: "A while loop tests the condition first, so the body may run zero times." },
      { q: "Which loop is guaranteed to execute its body at least once?", o: ["do-while", "while", "for", "foreach"], e: "A do-while loop runs the body once before checking the condition at the end." },
      { q: "Which keyword skips the rest of the current iteration and starts the next one?", o: ["continue", "break", "return", "pass"], e: "continue jumps to the next iteration of the loop." },
      { q: "Which keyword exits a loop entirely?", o: ["break", "continue", "stop", "end"], e: "break terminates the loop immediately and execution continues after it." },
      { q: "How many times does the body of for (int i = 0; i < 5; i++) run?", o: ["5 times", "4 times", "6 times", "Infinite"], e: "i takes the values 0, 1, 2, 3 and 4 — five iterations." },
      { q: "Which loop is most natural when the number of iterations is known?", o: ["for", "while", "do-while", "switch"], e: "The for loop packages initialization, condition and update, suiting counted loops." },
      { q: "What does foreach iterate over?", o: ["Each element in a collection or array", "Each index number", "Each method", "Nothing, it is not a loop"], e: "foreach yields each element in order without exposing the index." },
      { q: "Which of these creates an intentional infinite loop?", o: ["while (true) { }", "while (false) { }", "for (int i = 0; i > 10; i++) { }", "do { } while (false);"], e: "while (true) never becomes false, so the loop runs forever unless it is broken from inside." },
      { q: "In for (int i = 0; i < 3; i++), what is the value of i during the second iteration?", o: ["1", "0", "2", "3"], e: "i starts at 0; after the first iteration it increments to 1 for the second pass." },
      { q: "Can a for loop declare and initialize more than one variable?", o: ["Yes, separated by commas", "No, only one", "Only in a while loop", "Only with var"], e: "for (int i = 0, j = 10; i < j; i++, j--) is valid — multiple expressions are comma-separated." },
      { q: "Inside nested loops, what does break affect?", o: ["Only the innermost loop", "All loops", "The outer loop only", "It is not allowed"], e: "break exits just the loop that contains it; the enclosing loop continues." },
      { q: "In do { ... } while (condition); when is the condition checked?", o: ["After the body runs", "Before the body runs", "Never", "Only on the first pass"], e: "A do-while checks its condition at the end, guaranteeing one execution of the body." }
    ],
    arrays: [
      { q: "Which statement declares an int array of five elements?", o: ["int[] a = new int[5];", "int a[5];", "array<int> a(5);", "int a = new int(5);"], e: "C# uses square brackets on the type: int[] a = new int[5];" },
      { q: "What is the index of the first element in a C# array?", o: ["0", "1", "-1", "The array's length"], e: "C# arrays are zero-based, so the first element is at index 0." },
      { q: "Which property gives the number of elements in an array?", o: ["Length", "Count", "Size", "Total"], e: "Arrays expose the Length property; collections such as List<T> use Count." },
      { q: "Which exception is thrown when you access an index outside the array's bounds?", o: ["IndexOutOfRangeException", "NullReferenceException", "ArgumentException", "OverflowException"], e: "IndexOutOfRangeException signals an index that is negative or greater than the last valid one." },
      { q: "What does int[] nums = { 1, 2, 3 }; create?", o: ["An array of three elements", "A single int", "A List of three items", "An empty array"], e: "The brace initializer fills an array whose length is inferred as 3." },
      { q: "Can the size of an array be changed after it is created?", o: ["No, its size is fixed", "Yes, using Length", "Yes, with the resize keyword", "Only if it is empty"], e: "Arrays have a fixed size; use List<T> when the collection must grow or shrink." },
      { q: "What values does new int[3] contain right after creation?", o: ["Three zeros", "Three nulls", "Garbage values", "One zero and two nulls"], e: "Array elements are initialized to the default of their type, which is 0 for int." },
      { q: "How do you access the last element of an array named arr?", o: ["arr[arr.Length - 1]", "arr[arr.Length]", "arr[last]", "arr[-1]"], e: "Because indexing starts at 0, the last valid index is Length - 1." },
      { q: "Which declaration represents a jagged array (array of arrays)?", o: ["int[][] grid;", "int[,] grid;", "int[] grid;", "int grid[];"], e: "int[][] is a jagged array whose rows can have different lengths; int[,] is a rectangular 2D array." },
      { q: "In foreach (int n in nums), what does n hold?", o: ["The value of each element", "The index of each element", "The array itself", "The array's length"], e: "foreach assigns each element's value to the loop variable in turn." },
      { q: "What does int[,] grid = new int[2, 3]; declare?", o: ["A rectangular 2x3 two-dimensional array", "A jagged array of 2 rows", "Two separate arrays", "An array of 3 by 2 pairs"], e: "The comma inside the brackets declares a rectangular multidimensional array with 2 rows and 3 columns." },
      { q: "Which static method sorts an array in place?", o: ["Array.Sort(arr)", "arr.Sort()", "Array.Order(arr)", "arr.OrderBy()"], e: "Array.Sort sorts the given array's elements in ascending order in place." }
    ],
    methods: [
      { q: "Which keyword sends a value back from a method to its caller?", o: ["return", "yield", "out", "break"], e: "return ends the method and passes a value back to the caller." },
      { q: "Which return type indicates a method that returns no value?", o: ["void", "null", "empty", "None"], e: "void means the method performs an action but returns nothing." },
      { q: "What are the inputs listed in a method's parentheses called?", o: ["Parameters", "Arguments", "Returns", "Fields"], e: "Parameters are the variables declared in the signature; the values supplied at the call site are arguments." },
      { q: "What is method overloading?", o: ["Several methods with the same name but different parameter lists", "One method calling itself", "Replacing a method at runtime", "Hiding a method with a new one"], e: "Overloading lets the same method name serve different parameter signatures." },
      { q: "Which keyword lets you call a method without creating an instance?", o: ["static", "virtual", "public", "abstract"], e: "static members belong to the type itself, so they are called as ClassName.Method()." },
      { q: "How is an optional parameter declared?", o: ["By giving it a default value in the signature", "With the optional keyword", "With a nullable type", "It cannot be done"], e: "void Greet(string name = \"World\") makes name optional; callers may omit it." },
      { q: "Which keyword passes an argument by reference so the method can modify the caller's variable?", o: ["ref", "out", "val", "pass"], e: "ref requires the variable to be initialized and lets the method read and modify it." },
      { q: "What is the main purpose of the out keyword on a parameter?", o: ["To let a method return an additional value through the parameter", "To make a parameter read-only", "To copy a value", "To make a parameter optional"], e: "out parameters must be assigned inside the method and allow extra results, as in int.TryParse." },
      { q: "What makes up a method signature?", o: ["The method name and its parameter types", "Only the return type", "The body only", "The access modifier only"], e: "The signature is the name plus parameter types; it is what overloading resolution relies on." },
      { q: "What is recursion?", o: ["A method that calls itself", "A method called twice", "A loop that never ends", "A method with no parameters"], e: "Recursion is a method invoking itself, usually with a smaller input and a base case." },
      { q: "Which access modifier limits a member to its own class?", o: ["private", "public", "protected", "internal"], e: "private members are accessible only within the declaring class." },
      { q: "Why use named arguments when calling a method?", o: ["To supply arguments in any order by name", "To make the call run faster", "To convert types", "To make arguments optional"], e: "Named arguments like Print(age: 20) make calls clearer and allow a different order." }
    ],
    oop: [
      { q: "Which set lists the four pillars of object-oriented programming?", o: ["Encapsulation, Abstraction, Inheritance, Polymorphism", "Compilation, Linking, Loading, Running", "Classes, Objects, Methods, Fields", "Loops, Arrays, Methods, Strings"], e: "The four OOP pillars are encapsulation, abstraction, inheritance and polymorphism." },
      { q: "What does polymorphism allow?", o: ["The same interface to behave differently for different types", "A program to run faster", "Classes to have multiple constructors", "Variables to change type at runtime"], e: "Polymorphism lets one call site work with many types, each providing its own behavior." },
      { q: "Which symbol expresses inheritance in C#?", o: [":", "->", "::", "extends"], e: "class Dog : Animal means Dog derives from Animal; the colon introduces the base class or interfaces." },
      { q: "What is encapsulation typically achieved with?", o: ["Private fields exposed through public properties", "Global variables", "Multiple inheritance", "Static methods only"], e: "Encapsulation hides internal state behind a controlled public surface such as properties." },
      { q: "Which keyword prevents a class from being used as a base class?", o: ["sealed", "static", "private", "final"], e: "A sealed class cannot be inherited from (C# uses sealed, not final, for this)." },
      { q: "What must happen to an abstract method?", o: ["It must be overridden in a non-abstract derived class", "It runs on its own", "It cannot be overridden", "It must be static"], e: "An abstract method has no body and forces derived (non-abstract) classes to implement it." },
      { q: "Which keyword is used to provide a new implementation of a virtual method?", o: ["override", "overload", "virtual", "new"], e: "override replaces the inherited virtual or abstract member's implementation." },
      { q: "What does an interface define?", o: ["A contract of members that implementing types must provide", "A fully implemented class", "A global variable", "A loop structure"], e: "An interface lists required members without implementation; implementing classes supply the code." },
      { q: "How many classes can a C# class inherit from directly?", o: ["One", "Two", "Unlimited", "Zero"], e: "C# supports single class inheritance, though a class may implement many interfaces." },
      { q: "What does the virtual keyword on a method indicate?", o: ["The method may be overridden by a derived class", "The method runs without an instance", "The method cannot be changed", "The method returns null"], e: "virtual marks a member that derived classes can replace using override." },
      { q: "What is a base class?", o: ["A class that another class inherits from", "The class with the most methods", "Any abstract class", "A class with no constructor"], e: "The base (parent) class is the one being inherited; the inheriting type is the derived class." },
      { q: "What does the abstract modifier mean for a class?", o: ["It cannot be instantiated directly", "It cannot have methods", "It must be static", "It is sealed"], e: "Abstract classes cannot be instantiated with new; they exist to be inherited." }
    ],
    classes: [
      { q: "Which keyword creates a new instance of a class?", o: ["new", "create", "instance", "init"], e: "The new operator allocates an object and runs its constructor, e.g. new Car()." },
      { q: "What is a class best described as?", o: ["A blueprint for creating objects", "A single variable", "A loop", "A compiled program"], e: "A class defines the fields, properties and methods that its objects (instances) share." },
      { q: "What is an object?", o: ["An instance of a class", "A method", "A namespace", "A file"], e: "An object is a concrete instance created from a class blueprint." },
      { q: "What is a constructor?", o: ["A special method that initializes a new object", "A method that deletes an object", "A property that stores data", "A field of type string"], e: "A constructor runs when an object is created and sets up its initial state." },
      { q: "What must the name of a constructor match?", o: ["The class name", "The namespace name", "The method name", "The file name"], e: "A constructor has the same name as its class and no return type." },
      { q: "Which access modifier makes a member accessible from anywhere?", o: ["public", "private", "protected", "internal"], e: "public members are visible to all code that can reference the type." },
      { q: "What does the this keyword refer to?", o: ["The current instance of the class", "The base class", "The namespace", "A static field"], e: "this is a reference to the object on which the current method was invoked." },
      { q: "Why use a property with get and set accessors?", o: ["To control access to a field's value", "To declare a local variable", "To create a loop", "To define a namespace"], e: "Properties wrap fields so reads and writes can be validated or computed." },
      { q: "What is a field?", o: ["A variable declared inside a class", "A method parameter", "A local variable in Main", "A namespace"], e: "Fields store the data that each object of the class holds." },
      { q: "Do static members belong to an instance or to the class?", o: ["To the class itself", "To each instance", "To the namespace", "To the constructor"], e: "Static members are shared and accessed through the class name, not through an object." },
      { q: "Which keyword is used to declare a class?", o: ["class", "struct", "object", "type"], e: "The class keyword begins a class declaration, e.g. class Student { }." },
      { q: "Declaring a constructor private results in:", o: ["A class that cannot be instantiated from outside the class", "An abstract class", "A static class", "A compile error always"], e: "A private constructor blocks external instantiation, a pattern useful for singletons and static-only classes." }
    ],
    exceptions: [
      { q: "Which block contains code that might throw an exception?", o: ["try", "catch", "finally", "throw"], e: "Code that can fail is placed inside a try block so exceptions can be handled." },
      { q: "Which block handles a thrown exception?", o: ["catch", "try", "finally", "using"], e: "A catch block runs when an exception of the specified type is thrown in the try." },
      { q: "Which block runs whether or not an exception is thrown?", o: ["finally", "catch", "try", "throw"], e: "finally executes after the try (and any catch) regardless of the outcome, ideal for cleanup." },
      { q: "Which keyword raises an exception?", o: ["throw", "raise", "error", "panic"], e: "throw signals an exception, e.g. throw new ArgumentException(\"bad input\");" },
      { q: "Which exception is thrown by integer division by zero?", o: ["DivideByZeroException", "OverflowException", "ArithmeticException", "FormatException"], e: "Integer division by zero throws DivideByZeroException (floating-point division instead yields infinity/NaN)." },
      { q: "Which class is the base of all exceptions?", o: ["System.Exception", "System.Error", "System.Throwable", "System.BaseException"], e: "Every exception derives from System.Exception, the root of the exception hierarchy." },
      { q: "Which exception occurs when you use a null reference as if it were an object?", o: ["NullReferenceException", "ArgumentException", "InvalidCastException", "OverflowException"], e: "NullReferenceException is thrown when a member is accessed through a null reference." },
      { q: "Which exception signals an attempt to convert a badly formatted string to a number?", o: ["FormatException", "OverflowException", "NullReferenceException", "IOException"], e: "int.Parse(\"abc\") throws FormatException because the text is not a valid number." },
      { q: "Can a try statement have more than one catch block?", o: ["Yes, one per exception type", "No, only one ever", "Only with finally", "Only in loops"], e: "Multiple catch blocks let you handle different exception types differently, from most specific to least." },
      { q: "What does the finally block guarantee?", o: ["Its code runs even if an exception occurs", "The exception is hidden", "The program restarts", "The try block is skipped"], e: "finally always runs, making it the place to release resources or restore state." },
      { q: "Which is the recommended practice when catching exceptions?", o: ["Catch specific exception types you can actually handle", "Catch Exception and ignore it", "Catch nothing and let the app crash", "Use try only around Main"], e: "Handling specific, known exceptions keeps bugs visible and avoids swallowing unrelated errors." },
      { q: "Which exception is thrown when a method receives an argument it cannot accept?", o: ["ArgumentException", "NullReferenceException", "StackOverflowException", "FormatException"], e: "ArgumentException (and its subtype ArgumentNullException) signals invalid method arguments." }
    ]
  };

  /* =========================================================
     4. PERSISTENCE + PROFILE / XP / LEVELS
     ========================================================= */
  function defaultSave() {
    return {
      name: "",
      xp: 0,
      stats: { totalCorrect: 0, totalAnswered: 0, quizzesPlayed: 0, bestStreak: 0 },
      categoryBest: {},       // id -> { score, accuracy }
      flags: { perfectRun: false, speedAnswer: false },
      achievements: [],
      leaderboard: []
    };
  }

  var save = loadSave();

  function loadSave() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultSave();
      var data = JSON.parse(raw);
      var base = defaultSave();
      // shallow-safe merge so newer fields always exist
      base.name = typeof data.name === "string" ? data.name : "";
      base.xp = Number(data.xp) || 0;
      if (data.stats) {
        base.stats.totalCorrect = Number(data.stats.totalCorrect) || 0;
        base.stats.totalAnswered = Number(data.stats.totalAnswered) || 0;
        base.stats.quizzesPlayed = Number(data.stats.quizzesPlayed) || 0;
        base.stats.bestStreak = Number(data.stats.bestStreak) || 0;
      }
      if (data.categoryBest && typeof data.categoryBest === "object") base.categoryBest = data.categoryBest;
      if (data.flags && typeof data.flags === "object") {
        base.flags.perfectRun = !!data.flags.perfectRun;
        base.flags.speedAnswer = !!data.flags.speedAnswer;
      }
      if (Array.isArray(data.achievements)) base.achievements = data.achievements;
      if (Array.isArray(data.leaderboard)) base.leaderboard = data.leaderboard;
      return base;
    } catch (e) {
      return defaultSave();
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) { /* storage may be unavailable —— fail silently */ }
  }

  function playerName() {
    var n = (save.name || "").trim();
    return n || "Player";
  }

  // Cumulative-XP level curve: reaching level L requires an extra L*100 XP.
  function levelInfo(xp) {
    var level = 1, need = 100, floor = 0;
    while (xp >= floor + need) { floor += need; level++; need = level * 100; }
    return { level: level, into: xp - floor, need: need };
  }

  function addXp(amount) {
    var before = levelInfo(save.xp).level;
    save.xp = Math.max(0, save.xp + amount);
    var after = levelInfo(save.xp).level;
    if (after > before) {
      for (var lv = before + 1; lv <= after; lv++) {
        toast("xp", "Level Up!", "You reached level " + lv + ".");
      }
    }
  }

  function isCategoryUnlocked(catId) {
    var idx = categoryIndex(catId);
    if (idx <= 0) return true;
    var prev = CATEGORIES[idx - 1].id;
    var best = save.categoryBest[prev];
    return !!(best && best.accuracy >= UNLOCK_ACCURACY);
  }

  function categoryIndex(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return i;
    return -1;
  }

  function categoriesCompleted() {
    return Object.keys(save.categoryBest).length;
  }

  /* =========================================================
     5. ACHIEVEMENTS
     check(save) returns current numeric progress; goal is the
     target. Unlocked when progress >= goal.
     ========================================================= */
  var ACHIEVEMENTS = [
    { id: "first-quiz", name: "First Steps", icon: "\u2605", desc: "Complete your first quiz.", goal: 1, check: function (s) { return s.stats.quizzesPlayed; } },
    { id: "perfect", name: "Flawless", icon: "\u2726", desc: "Score 100% in any quiz.", goal: 1, check: function (s) { return s.flags.perfectRun ? 1 : 0; } },
    { id: "streak-5", name: "On Fire", icon: "\u25B2", desc: "Reach a 5-answer streak.", goal: 5, check: function (s) { return s.stats.bestStreak; } },
    { id: "streak-10", name: "Unstoppable", icon: "\u25C6", desc: "Reach a 10-answer streak.", goal: 10, check: function (s) { return s.stats.bestStreak; } },
    { id: "correct-50", name: "Sharp Shooter", icon: "\u25CF", desc: "Answer 50 questions correctly.", goal: 50, check: function (s) { return s.stats.totalCorrect; } },
    { id: "correct-200", name: "C# Scholar", icon: "\u25A0", desc: "Answer 200 questions correctly.", goal: 200, check: function (s) { return s.stats.totalCorrect; } },
    { id: "speed", name: "Quick Thinker", icon: "\u00BB", desc: "Answer correctly with 10+ seconds left.", goal: 1, check: function (s) { return s.flags.speedAnswer ? 1 : 0; } },
    { id: "level-5", name: "Rising Star", icon: "\u2606", desc: "Reach player level 5.", goal: 5, check: function (s) { return levelInfo(s.xp).level; } },
    { id: "xp-1000", name: "XP Hunter", icon: "\u2713", desc: "Earn 1,000 total XP.", goal: 1000, check: function (s) { return s.xp; } },
    { id: "half-cats", name: "Halfway There", icon: "\u25C8", desc: "Complete 5 different categories.", goal: 5, check: function () { return categoriesCompleted(); } },
    { id: "all-cats", name: "Quest Master", icon: "\u265B", desc: "Complete all 10 categories.", goal: 10, check: function () { return categoriesCompleted(); } },
    { id: "veteran", name: "Veteran", icon: "\u271A", desc: "Play 25 quizzes.", goal: 25, check: function (s) { return s.stats.quizzesPlayed; } }
  ];

  function evaluateAchievements() {
    var newly = [];
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      var a = ACHIEVEMENTS[i];
      if (save.achievements.indexOf(a.id) !== -1) continue;
      if (a.check(save) >= a.goal) {
        save.achievements.push(a.id);
        newly.push(a);
      }
    }
    return newly;
  }

  function achievementById(id) {
    for (var i = 0; i < ACHIEVEMENTS.length; i++) if (ACHIEVEMENTS[i].id === id) return ACHIEVEMENTS[i];
    return null;
  }

  /* =========================================================
     6. UTILITIES
     ========================================================= */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  /* ---- Toasts ---- */
  var toastStack = $("toast-stack");
  function toast(kind, title, msg) {
    if (!toastStack) return;
    var icons = { success: "\u2713", badge: "\u2605", xp: "\u2191", info: "\u2022" };
    var t = el("div", "toast " + (kind || "info"));
    var ic = el("div", "toast-icon", icons[kind] || icons.info);
    var body = el("div", "toast-body");
    body.appendChild(el("span", "toast-title", title));
    if (msg) body.appendChild(el("span", "toast-msg", msg));
    t.appendChild(ic); t.appendChild(body);
    toastStack.appendChild(t);
    setTimeout(function () {
      t.classList.add("leaving");
      setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 320);
    }, 3200);
  }

  /* ---- Confetti ---- */
  var confettiCanvas = $("confetti-canvas");
  var confettiCtx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
  var confettiParts = [];
  var confettiRAF = null;

  function sizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function launchConfetti(duration) {
    if (!confettiCtx) return;
    sizeConfetti();
    var colors = ["#8b5cf6", "#3b82f6", "#22d3ee", "#22c55e", "#fbbf24", "#a855f7"];
    var count = 150;
    for (var i = 0; i < count; i++) {
      confettiParts.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * confettiCanvas.height * 0.4,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        size: 5 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: duration || 2600
      });
    }
    if (!confettiRAF) confettiRAF = requestAnimationFrame(confettiTick);
  }

  var lastFrame = 0;
  function confettiTick(ts) {
    if (!confettiCtx) { confettiRAF = null; return; }
    var dt = lastFrame ? (ts - lastFrame) : 16;
    lastFrame = ts;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (var i = confettiParts.length - 1; i >= 0; i--) {
      var p = confettiParts[i];
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= dt;
      p.vy += 0.03;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.globalAlpha = clamp(p.life / 900, 0, 1);
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      confettiCtx.restore();
      if (p.life <= 0 || p.y > confettiCanvas.height + 40) confettiParts.splice(i, 1);
    }
    if (confettiParts.length) {
      confettiRAF = requestAnimationFrame(confettiTick);
    } else {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiRAF = null; lastFrame = 0;
    }
  }

  window.addEventListener("resize", sizeConfetti);

  /* =========================================================
     7. NAVIGATION / VIEW ROUTER
     ========================================================= */
  var currentView = "home";
  var NAV_MAP = {
    "home": "view-home",
    "categories": "view-categories",
    "how-to-play": "view-how-to-play",
    "achievements": "view-achievements",
    "leaderboard": "view-leaderboard",
    "about": "view-about",
    "quiz": "view-quiz",
    "results": "view-results",
    "review": "view-review"
  };

  function showView(view) {
    currentView = view;
    var ids = Object.keys(NAV_MAP);
    for (var i = 0; i < ids.length; i++) {
      var node = $(NAV_MAP[ids[i]]);
      if (node) node.hidden = (ids[i] !== view);
    }
    // nav highlighting (only for top-level pages)
    var links = document.querySelectorAll(".nav-link");
    for (var j = 0; j < links.length; j++) {
      var isActive = links[j].getAttribute("data-nav") === view;
      links[j].classList.toggle("active", isActive);
    }
    closeMobileNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigate(view) {
    if (view === "quiz") { showView("quiz"); return; }
    // leaving an active quiz guards against accidental loss of progress
    if (game && !game.finished && currentView === "quiz") {
      if (!window.confirm("Leave the current quiz? Your progress in this run will be lost.")) return;
      stopTimer();
      game = null;
    }
    if (view === "home") renderHome();
    if (view === "categories") renderCategories();
    if (view === "achievements") renderAchievements();
    if (view === "leaderboard") renderLeaderboard();
    showView(view);
  }

  function bindNav() {
    var navBtns = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].addEventListener("click", function () {
        navigate(this.getAttribute("data-nav"));
      });
    }
    var toggle = $("nav-toggle");
    var nav = $("site-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
  }

  function closeMobileNav() {
    var nav = $("site-nav"), toggle = $("nav-toggle");
    if (nav) nav.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  /* =========================================================
     8. RENDERING — HUD, HOME, CATEGORIES, ACHIEVEMENTS, LB
     ========================================================= */
  function renderHud() {
    var info = levelInfo(save.xp);
    var lvl = $("hud-level"), fill = $("hud-xp-fill"), txt = $("hud-xp-text");
    if (lvl) lvl.textContent = info.level;
    if (fill) fill.style.width = Math.round((info.into / info.need) * 100) + "%";
    if (txt) txt.textContent = info.into + " / " + info.need + " XP";
  }

  function renderHome() {
    // hero stat chips
    var info = levelInfo(save.xp);
    var best = overallBest();
    var stats = $("hero-stats");
    if (stats) {
      clear(stats);
      stats.appendChild(chip("\u2191", info.level, "Player Level"));
      stats.appendChild(chip("\u2605", best.score, "Best Score"));
      stats.appendChild(chip("\u2713", best.accuracy + "%", "Best Accuracy"));
      stats.appendChild(chip("\u25C6", save.achievements.length + "/" + ACHIEVEMENTS.length, "Badges"));
    }

    // progress summary
    var ps = $("home-progress");
    if (ps) {
      clear(ps);
      ps.appendChild(progressRow("Level " + info.level, info.into, info.need, info.into + " / " + info.need + " XP"));
      ps.appendChild(progressRow("Categories Completed", categoriesCompleted(), CATEGORIES.length, categoriesCompleted() + " / " + CATEGORIES.length));
      var acc = save.stats.totalAnswered ? Math.round((save.stats.totalCorrect / save.stats.totalAnswered) * 100) : 0;
      ps.appendChild(progressRow("Overall Accuracy", acc, 100, acc + "%"));

      var statsWrap = el("div", "ps-stats");
      statsWrap.appendChild(miniStat(save.stats.totalCorrect, "Correct"));
      statsWrap.appendChild(miniStat(save.stats.totalAnswered, "Answered"));
      statsWrap.appendChild(miniStat(save.stats.quizzesPlayed, "Quizzes"));
      statsWrap.appendChild(miniStat(save.stats.bestStreak, "Best Streak"));
      ps.appendChild(statsWrap);
    }

    // highscore box
    var hs = $("home-highscore");
    if (hs) {
      clear(hs);
      hs.appendChild(hsItem("Top Score", best.score + " pts"));
      hs.appendChild(hsItem("Top Accuracy", best.accuracy + "%"));
      hs.appendChild(hsItem("Quizzes Played", save.stats.quizzesPlayed));
      hs.appendChild(hsItem("Total XP", save.xp));
    }

    renderCategoryGrid($("home-categories"));
  }

  function chip(icon, value, label) {
    var c = el("div", "hs-chip");
    c.appendChild(el("span", "hs-ic", icon));
    var box = el("div");
    box.appendChild(el("span", "hs-v", String(value) + " "));
    box.appendChild(el("span", "hs-l", label));
    c.appendChild(box);
    return c;
  }

  function progressRow(label, value, max, valueText) {
    var row = el("div", "ps-row");
    var top = el("div", "ps-top");
    top.appendChild(el("span", "ps-label", label));
    top.appendChild(el("span", "ps-value", valueText));
    var bar = el("div", "ps-bar");
    var fill = el("span");
    fill.style.width = clamp(Math.round((value / max) * 100), 0, 100) + "%";
    bar.appendChild(fill);
    row.appendChild(top); row.appendChild(bar);
    return row;
  }

  function miniStat(value, label) {
    var s = el("div", "ps-stat");
    s.appendChild(el("span", "v", String(value)));
    s.appendChild(el("span", "l", label));
    return s;
  }

  function hsItem(label, value) {
    var i = el("div", "hs-item");
    i.appendChild(el("span", "l", label));
    i.appendChild(el("span", "v", String(value)));
    return i;
  }

  function overallBest() {
    var best = { score: 0, accuracy: 0 };
    var ids = Object.keys(save.categoryBest);
    for (var i = 0; i < ids.length; i++) {
      var b = save.categoryBest[ids[i]];
      if (b.score > best.score) best.score = b.score;
      if (b.accuracy > best.accuracy) best.accuracy = b.accuracy;
    }
    return best;
  }

  function renderCategoryGrid(container) {
    if (!container) return;
    clear(container);
    for (var i = 0; i < CATEGORIES.length; i++) {
      container.appendChild(buildCategoryCard(CATEGORIES[i], categoryIndex(CATEGORIES[i].id)));
    }
  }

  function buildCategoryCard(cat, idx) {
    var unlocked = isCategoryUnlocked(cat.id);
    var best = save.categoryBest[cat.id];
    var card = el("div", "cat-card" + (unlocked ? "" : " locked"));

    var head = el("div", "cat-head");
    head.appendChild(el("div", "cat-icon", cat.icon));
    head.appendChild(el("span", "cat-num", "CAT " + (idx + 1)));
    card.appendChild(head);

    var body = el("div", "cat-body");
    body.appendChild(el("h3", "cat-name", cat.name));
    body.appendChild(el("p", "cat-desc", cat.desc));
    card.appendChild(body);

    var foot = el("div", "cat-foot");
    if (!unlocked) {
      foot.appendChild(el("span", "cat-status locked", "Locked"));
      var note = el("span", "cat-lock-note", "Score " + UNLOCK_ACCURACY + "% on CAT " + idx);
      foot.appendChild(note);
    } else if (best) {
      var done = best.accuracy >= UNLOCK_ACCURACY;
      foot.appendChild(el("span", "cat-status " + (done ? "done" : "open"), done ? "Completed" : "Played"));
      foot.appendChild(el("span", "cat-best", "Best: " + best.score + " pts"));
    } else {
      foot.appendChild(el("span", "cat-status open", "Ready"));
    }
    card.appendChild(foot);

    if (unlocked) {
      var play = el("button", "cat-play", best ? "Play Again" : "Play");
      play.setAttribute("type", "button");
      play.addEventListener("click", function () { startQuiz(cat.id); });
      card.appendChild(play);
    }

    return card;
  }

  function renderCategories() {
    renderCategoryGrid($("category-grid"));
  }

  function renderAchievements() {
    var summary = $("ach-summary");
    if (summary) {
      clear(summary);
      summary.appendChild(summaryItem(save.achievements.length + " / " + ACHIEVEMENTS.length, "Unlocked"));
      var pct = Math.round((save.achievements.length / ACHIEVEMENTS.length) * 100);
      summary.appendChild(summaryItem(pct + "%", "Collection"));
      summary.appendChild(summaryItem(save.stats.quizzesPlayed, "Quizzes Played"));
    }

    var grid = $("ach-grid");
    if (!grid) return;
    clear(grid);
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      var a = ACHIEVEMENTS[i];
      var unlocked = save.achievements.indexOf(a.id) !== -1;
      var prog = clamp(a.check(save), 0, a.goal);

      var card = el("div", "ach-card " + (unlocked ? "unlocked" : "locked"));
      card.appendChild(el("div", "ach-icon", a.icon));
      var info = el("div", "ach-info");
      info.appendChild(el("span", "ach-name", a.name));
      info.appendChild(el("span", "ach-desc", a.desc));
      info.appendChild(el("span", "ach-state", unlocked ? "Unlocked" : "Locked"));
      if (!unlocked && a.goal > 1) {
        var bar = el("div", "ach-progress");
        var fill = el("span");
        fill.style.width = Math.round((prog / a.goal) * 100) + "%";
        bar.appendChild(fill);
        info.appendChild(bar);
      }
      card.appendChild(info);
      grid.appendChild(card);
    }
  }

  function summaryItem(value, label) {
    var s = el("div", "as-item");
    s.appendChild(el("span", "as-v", String(value)));
    s.appendChild(el("span", "as-l", label));
    return s;
  }

  function renderLeaderboard() {
    var filter = $("lb-filter");
    var list = $("lb-list");
    if (!filter || !list) return;

    // (re)build filter options once, preserving selection
    if (filter.options.length <= 1) {
      for (var i = 0; i < CATEGORIES.length; i++) {
        var o = el("option", null, CATEGORIES[i].name);
        o.value = CATEGORIES[i].id;
        filter.appendChild(o);
      }
    }

    var selected = filter.value || "all";
    var rows = save.leaderboard.slice();
    if (selected !== "all") rows = rows.filter(function (r) { return r.category === selected; });
    rows.sort(function (a, b) { return b.score - a.score || b.accuracy - a.accuracy; });
    rows = rows.slice(0, LB_MAX);

    clear(list);
    if (!rows.length) {
      var empty = el("li", "lb-empty", "No scores yet. Play a quiz to appear on the leaderboard!");
      list.appendChild(empty);
      return;
    }
    for (var k = 0; k < rows.length; k++) {
      var r = rows[k];
      var li = el("li", "lb-item" + (k === 0 ? " top1" : k === 1 ? " top2" : k === 2 ? " top3" : ""));
      li.appendChild(el("span", "lb-rank", String(k + 1)));
      var main = el("div", "lb-main");
      main.appendChild(el("span", "lb-name", r.name || "Player"));
      main.appendChild(el("span", "lb-meta", r.categoryName + "  \u00B7  " + r.accuracy + "% accuracy"));
      li.appendChild(main);
      var sc = el("div", "lb-score");
      sc.appendChild(el("span", "sv", r.score + " pts"));
      sc.appendChild(el("span", "sl", "score"));
      li.appendChild(sc);
      list.appendChild(li);
    }
  }

  /* =========================================================
     9. QUIZ ENGINE
     ========================================================= */
  var game = null;
  var timerId = null;

  function buildQuizQuestions(catId) {
    var pool = QUESTION_BANK[catId].slice();
    shuffle(pool);
    var picked = pool.slice(0, Math.min(QUESTIONS_PER_QUIZ, pool.length));
    return picked.map(function (raw) {
      // options: index 0 is correct by convention; shuffle then track it
      var opts = raw.o.map(function (text, i) { return { text: text, correct: i === 0 }; });
      shuffle(opts);
      return { q: raw.q, code: raw.code || null, options: opts, explanation: raw.e };
    });
  }

  function startQuiz(catId) {
    if (!isCategoryUnlocked(catId)) {
      toast("info", "Category Locked", "Score " + UNLOCK_ACCURACY + "% on the previous category first.");
      return;
    }
    if (!save.name.trim()) {
      toast("info", "Name Required", "Enter a player name on the home page first.");
      navigate("home");
      var input = $("player-name");
      if (input) input.focus();
      return;
    }

    game = {
      categoryId: catId,
      category: CATEGORIES[categoryIndex(catId)],
      questions: buildQuizQuestions(catId),
      index: 0,
      score: 0,
      correct: 0,
      incorrect: 0,
      streak: 0,
      bestStreak: 0,
      xpEarned: 0,
      answered: false,
      timeLeft: SECONDS_PER_QUESTION,
      answers: [],       // per-question record
      finished: false
    };

    var nameEl = $("quiz-cat-name");
    if (nameEl) nameEl.textContent = game.category.name;

    showView("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    var q = game.questions[game.index];
    game.answered = false;
    game.timeLeft = SECONDS_PER_QUESTION;

    var counter = $("question-counter");
    if (counter) counter.textContent = "Question " + (game.index + 1) + " of " + game.questions.length;

    var fill = $("quiz-progress-fill");
    if (fill) fill.style.width = (game.index / game.questions.length) * 100 + "%";

    var qText = $("question-text");
    if (qText) qText.textContent = q.q;

    var codeBox = $("question-code");
    var codeEl = codeBox ? codeBox.querySelector("code") : null;
    if (codeBox && codeEl) {
      if (q.code) { codeEl.textContent = q.code; codeBox.hidden = false; }
      else { codeEl.textContent = ""; codeBox.hidden = true; }
    }

    // options
    var optsWrap = $("options");
    clear(optsWrap);
    var letters = ["A", "B", "C", "D", "E"];
    for (var i = 0; i < q.options.length; i++) {
      var btn = el("button", "option");
      btn.setAttribute("type", "button");
      btn.setAttribute("role", "option");
      btn.setAttribute("data-index", String(i));
      btn.appendChild(el("span", "opt-key", letters[i]));
      btn.appendChild(el("span", "opt-text", q.options[i].text));
      btn.appendChild(el("span", "opt-mark", "\u2713"));
      btn.addEventListener("click", onOptionClick);
      optsWrap.appendChild(btn);
    }

    // reset explanation + next
    var expl = $("explanation");
    if (expl) expl.hidden = true;
    var next = $("btn-next");
    if (next) { next.disabled = true; next.textContent = (game.index === game.questions.length - 1) ? "Finish Quiz" : "Next Question"; }

    var hint = $("timer-hint");
    if (hint) hint.textContent = "Answer before time runs out";

    updateLiveScore(false);
    startTimer();
  }

  function onOptionClick() {
    if (game.answered) return;
    var idx = parseInt(this.getAttribute("data-index"), 10);
    var opts = game.questions[game.index].options;
    var correctIdx = -1;
    for (var i = 0; i < opts.length; i++) if (opts[i].correct) correctIdx = i;
    var isRight = (idx === correctIdx);
    resolveAnswer(idx, isRight);
  }

  function resolveAnswer(selectedIdx, isRight) {
    if (game.answered) return;
    game.answered = true;
    stopTimer();

    var q = game.questions[game.index];
    var opts = q.options;
    var buttons = $("options").children;
    var correctIdx = -1;
    for (var i = 0; i < opts.length; i++) if (opts[i].correct) correctIdx = i;

    for (var b = 0; b < buttons.length; b++) {
      buttons[b].classList.add("locked");
      var bi = parseInt(buttons[b].getAttribute("data-index"), 10);
      var mark = buttons[b].querySelector(".opt-mark");
      if (bi === correctIdx) {
        buttons[b].classList.add("correct");
        if (mark) mark.textContent = "\u2713";
      } else if (selectedIdx !== null && bi === selectedIdx) {
        buttons[b].classList.add("wrong");
        if (mark) mark.textContent = "\u2715";
      } else {
        buttons[b].classList.add("dim");
      }
    }

    if (isRight) {
      game.correct++;
      game.streak++;
      if (game.streak > game.bestStreak) game.bestStreak = game.streak;
      game.score += POINTS_PER_CORRECT;
      var bonus = Math.min((game.streak - 1) * STREAK_BONUS_XP, STREAK_BONUS_CAP);
      game.xpEarned += POINTS_PER_CORRECT + bonus;
      if (game.timeLeft >= 10) save.flags.speedAnswer = true;

      var next = $("btn-next");
      if (next) next.textContent = (game.index === game.questions.length - 1) ? "Finish Quiz" : "Next Question";
    } else {
      game.incorrect++;
      game.streak = 0;
    }

    game.answers.push({
      question: q.q,
      code: q.code,
      selected: selectedIdx,
      correctIndex: correctIdx,
      wasCorrect: isRight,
      timedOut: selectedIdx === null,
      explanation: q.explanation,
      options: opts
    });

    showExplanation(q.explanation);
    updateLiveScore(true);

    var nextBtn = $("btn-next");
    if (nextBtn) nextBtn.disabled = false;

    var hint = $("timer-hint");
    if (hint) hint.textContent = selectedIdx === null ? "Time's up! The correct answer is highlighted." : (isRight ? "Correct! Well done." : "Not quite. Check the explanation.");
  }

  function showExplanation(text) {
    var box = $("explanation");
    var t = $("explanation-text");
    if (t) t.textContent = text;
    if (box) box.hidden = false;
  }

  function updateLiveScore(bump) {
    var s = $("live-score"), st = $("live-streak");
    if (s) {
      s.textContent = game.score;
      if (bump) { s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump"); }
    }
    if (st) st.textContent = game.streak;
  }

  /* ---- Timer ---- */
  function startTimer() {
    stopTimer();
    var ring = $("timer-ring");
    var text = $("timer-text");
    setRing(Math.round((game.timeLeft / SECONDS_PER_QUESTION) * 100), ring);
    if (text) text.textContent = game.timeLeft;
    timerId = setInterval(function () {
      game.timeLeft--;
      var pct = Math.round((game.timeLeft / SECONDS_PER_QUESTION) * 100);
      setRing(pct, ring);
      if (text) text.textContent = Math.max(0, game.timeLeft);
      if (game.timeLeft <= 0) {
        stopTimer();
        if (!game.answered) resolveAnswer(null, false);
      }
    }, 1000);
  }

  function setRing(pct, ring) {
    if (!ring) return;
    ring.style.setProperty("--p", pct);
    ring.classList.toggle("warn", pct <= 50 && pct > 25);
    ring.classList.toggle("danger", pct <= 25);
  }

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function nextQuestion() {
    if (!game.answered) return;
    game.index++;
    if (game.index >= game.questions.length) {
      finishQuiz();
    } else {
      renderQuestion();
    }
  }

  function quitQuiz() {
    if (!game) { navigate("categories"); return; }
    if (window.confirm("Quit this quiz? Your progress in this run will not be saved.")) {
      stopTimer();
      game = null;
      navigate("categories");
    }
  }

  /* =========================================================
     10. RESULTS & REVIEW
     ========================================================= */
  function performanceMessage(accuracy) {
    if (accuracy === 100) return "Perfect score! You are a C# Grandmaster.";
    if (accuracy >= 90) return "Outstanding! Nearly flawless C# skills.";
    if (accuracy >= 80) return "Excellent work! You really know your C#.";
    if (accuracy >= 70) return "Great job! You have a solid understanding.";
    if (accuracy >= 50) return "Good effort! Review and try again to improve.";
    if (accuracy >= 30) return "Keep practicing — you are getting there.";
    return "A tough round! Study the explanations and retry.";
  }

  function finishQuiz() {
    stopTimer();
    game.finished = true;

    var total = game.questions.length;
    var accuracy = Math.round((game.correct / total) * 100);

    // completion bonus
    game.xpEarned += COMPLETION_BONUS_XP;

    // update profile
    save.stats.totalCorrect += game.correct;
    save.stats.totalAnswered += total;
    save.stats.quizzesPlayed += 1;
    if (game.bestStreak > save.stats.bestStreak) save.stats.bestStreak = game.bestStreak;
    if (accuracy === 100) save.flags.perfectRun = true;

    var prevBest = save.categoryBest[game.categoryId];
    var isNewBest = !prevBest || game.score > prevBest.score;
    if (!prevBest || game.score > prevBest.score) save.categoryBest[game.categoryId] = { score: game.score, accuracy: accuracy };
    else save.categoryBest[game.categoryId] = { score: prevBest.score, accuracy: Math.max(prevBest.accuracy, accuracy) };

    addXp(game.xpEarned);

    // leaderboard
    save.leaderboard.push({
      name: playerName(),
      category: game.categoryId,
      categoryName: game.category.name,
      score: game.score,
      accuracy: accuracy,
      date: Date.now()
    });
    save.leaderboard.sort(function (a, b) { return b.score - a.score; });
    save.leaderboard = save.leaderboard.slice(0, LB_MAX);

    // achievements
    var unlocked = evaluateAchievements();
    persist();

    // paint results UI
    paintResults(accuracy, isNewBest);

    renderHud();

    // feedback
    if (unlocked.length) {
      for (var i = 0; i < unlocked.length; i++) {
        (function (a) { setTimeout(function () { toast("badge", "Badge Unlocked: " + a.name, a.desc); }, 400 + i * 450); })(unlocked[i]);
      }
    }
    toast("success", "Quiz Complete", "+" + game.xpEarned + " XP earned");
    if (accuracy >= 80) launchConfetti(3200);

    showView("results");
  }

  function paintResults(accuracy, isNewBest) {
    var set = function (id, val) { var e = $(id); if (e) e.textContent = val; };
    set("results-cat", game.category.name);
    animateNumber($("results-score"), game.score);
    set("perf-message", performanceMessage(accuracy));
    set("res-correct", game.correct);
    set("res-incorrect", game.incorrect);
    set("res-accuracy", accuracy + "%");
    set("res-xp", "+" + game.xpEarned);
    set("res-streak", game.bestStreak);

    // unlock status of the NEXT category
    var unlockEl = $("res-unlock");
    if (unlockEl) {
      var idx = categoryIndex(game.categoryId);
      if (idx >= CATEGORIES.length - 1) {
        unlockEl.textContent = "Final category";
      } else if (accuracy >= UNLOCK_ACCURACY) {
        unlockEl.textContent = CATEGORIES[idx + 1].name + " unlocked!";
      } else {
        unlockEl.textContent = "Score " + UNLOCK_ACCURACY + "% to unlock " + CATEGORIES[idx + 1].name;
      }
    }

    // level info
    var info = levelInfo(save.xp);
    var lvl = $("res-level");
    if (lvl) lvl.textContent = "Level " + info.level + " \u00B7 " + info.into + " / " + info.need + " XP";
  }

  function animateNumber(node, target) {
    if (!node) return;
    var start = 0, dur = 700, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = clamp((ts - t0) / dur, 0, 1);
      node.textContent = Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
      else node.textContent = target;
    }
    requestAnimationFrame(step);
  }

  function renderReview() {
    var wrap = $("review-list");
    var sub = $("review-sub");
    if (sub) sub.textContent = game ? (game.category.name + " \u00B7 " + game.correct + " of " + game.questions.length + " correct") : "";
    if (!wrap || !game) return;
    clear(wrap);

    for (var i = 0; i < game.answers.length; i++) {
      var a = game.answers[i];
      var item = el("div", "review-item " + (a.wasCorrect ? "ok" : "bad"));

      var head = el("div", "review-head");
      head.appendChild(el("span", "review-qnum", "Q" + (i + 1)));
      head.appendChild(el("span", "review-badge " + (a.wasCorrect ? "ok" : "bad"), a.wasCorrect ? "Correct" : (a.timedOut ? "Timed Out" : "Incorrect")));
      item.appendChild(head);

      item.appendChild(el("p", "review-q", a.question));
      if (a.code) {
        var pre = el("pre", "code-block");
        var code = el("code", null, a.code);
        pre.appendChild(code);
        item.appendChild(pre);
      }

      var answers = el("div", "review-answers");
      var correctText = a.options[a.correctIndex].text;

      // user's answer row
      var userRow = el("div", "rev-answer user" + (a.wasCorrect ? " ok" : ""));
      userRow.appendChild(el("span", "rk", "Your answer"));
      userRow.appendChild(el("span", null, a.selected === null ? "Not answered" : a.options[a.selected].text));
      answers.appendChild(userRow);

      // correct answer row (skip duplicate when user was right)
      if (!a.wasCorrect) {
        var corrRow = el("div", "rev-answer correct");
        corrRow.appendChild(el("span", "rk", "Correct"));
        corrRow.appendChild(el("span", "rv-tag", correctText));
        answers.appendChild(corrRow);
      }
      item.appendChild(answers);

      var expl = el("p", "review-expl");
      var strong = el("strong", null, "Explanation: ");
      expl.appendChild(strong);
      expl.appendChild(document.createTextNode(a.explanation));
      item.appendChild(expl);

      wrap.appendChild(item);
    }
  }

  /* =========================================================
     11. BOOT
     ========================================================= */
  function bindControls() {
    var nameInput = $("player-name");
    if (nameInput) {
      nameInput.value = save.name;
      nameInput.addEventListener("input", function () {
        save.name = this.value.slice(0, 18);
        persist();
      });
      nameInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          startQuiz(CATEGORIES[0].id);
        }
      });
    }

    var startBtn = $("btn-start");
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (!save.name.trim()) {
          toast("info", "Name Required", "Please enter a player name to start.");
          if (nameInput) nameInput.focus();
          return;
        }
        startQuiz(CATEGORIES[0].id);
      });
    }

    var nextBtn = $("btn-next");
    if (nextBtn) nextBtn.addEventListener("click", nextQuestion);

    var quitBtn = $("btn-quit");
    if (quitBtn) quitBtn.addEventListener("click", quitQuiz);

    var reviewBtn = $("btn-review");
    if (reviewBtn) reviewBtn.addEventListener("click", function () {
      if (!game) { navigate("categories"); return; }
      renderReview();
      showView("review");
    });

    var reviewBack = $("btn-review-back");
    if (reviewBack) reviewBack.addEventListener("click", function () { showView("results"); });

    var playAgain = $("btn-play-again");
    if (playAgain) playAgain.addEventListener("click", function () {
      if (game) startQuiz(game.categoryId);
    });

    var clearLb = $("btn-clear-lb");
    if (clearLb) clearLb.addEventListener("click", function () {
      if (window.confirm("Clear the entire leaderboard? This cannot be undone.")) {
        save.leaderboard = [];
        persist();
        renderLeaderboard();
        toast("info", "Leaderboard Cleared", "All recorded scores were removed.");
      }
    });

    var lbFilter = $("lb-filter");
    if (lbFilter) lbFilter.addEventListener("change", renderLeaderboard);

    // keyboard shortcuts during a quiz
    document.addEventListener("keydown", function (e) {
      if (currentView !== "quiz" || !game || game.finished) return;
      if (e.key === "Enter" && game.answered) { e.preventDefault(); nextQuestion(); }
      var map = { "1": 0, "2": 1, "3": 2, "4": 3 };
      if (map.hasOwnProperty(e.key) && !game.answered) {
        var btns = $("options").children;
        var idx = map[e.key];
        if (btns[idx]) btns[idx].click();
      }
    });
  }

  function init() {
    bindNav();
    bindControls();
    renderHud();
    renderHome();
    showView("home");
    sizeConfetti();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
