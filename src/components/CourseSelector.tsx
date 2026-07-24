import React, { useState } from "react";
import { Course } from "../types";
import { Search, GraduationCap, Clock, Award, BookOpen, ChevronRight, Sparkles } from "lucide-react";

interface CourseSelectorProps {
  courses: Course[];
  activeCourseId: string | null;
  onSelectCourse: (courseId: string) => void;
}

export default function CourseSelector({ courses, activeCourseId, onSelectCourse }: CourseSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(courses.map((c) => c.category)))];
  const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = selectedDifficulty === "All" || course.difficulty === selectedDifficulty;
    const matchesCategory = selectedCategory === "All" || course.category === selectedCategory;

    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters bar */}
      <div className="bg-[#161B22] border border-white/5 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
          <input
            type="text"
            placeholder="Search lessons, fields, or professors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-white/5 bg-[#0D1117] text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-white/5 bg-[#0D1117] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-300 cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Subjects" : cat}
              </option>
            ))}
          </select>

          {/* Difficulty Filter */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-white/5 bg-[#0D1117] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-300 cursor-pointer"
          >
            {difficulties.map((diff) => (
              <option key={diff} value={diff}>
                {diff === "All" ? "All Levels" : diff}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => {
            const isActive = activeCourseId === course.id;
            return (
              <div
                key={course.id}
                onClick={() => onSelectCourse(course.id)}
                className={`group relative flex flex-col h-full rounded-2xl bg-[#161B22] border cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-white/10 ${
                  isActive ? "ring-2 ring-indigo-600 border-transparent shadow-md" : "border-white/5"
                }`}
              >
                {/* Course Header with Colorful Gradient */}
                <div className={`h-36 bg-gradient-to-br ${course.thumbnail} p-5 flex flex-col justify-between relative`}>
                  <div className="absolute top-0 right-0 p-4 opacity-15">
                    <GraduationCap className="w-24 h-24 text-white" />
                  </div>
                  <div className="flex justify-between items-start z-10">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/20 text-white backdrop-blur-md">
                      {course.category}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md ${
                        course.difficulty === "Beginner"
                          ? "bg-emerald-500/20 text-emerald-100"
                          : course.difficulty === "Intermediate"
                          ? "bg-amber-500/20 text-amber-100"
                          : "bg-rose-500/20 text-rose-100"
                      }`}
                    >
                      {course.difficulty}
                    </span>
                  </div>
                  <div className="z-10">
                    <h3 className="text-white font-display font-bold text-lg leading-tight tracking-tight group-hover:text-indigo-100 transition-colors">
                      {course.title}
                    </h3>
                  </div>
                </div>

                {/* Course Description Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">
                    {course.description}
                  </p>

                  <div className="space-y-3 pt-3 border-t border-white/5">
                    {/* Course details metadata */}
                    <div className="flex justify-between items-center text-[11px] text-slate-400 font-medium">
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                        <span>{course.lessons.length} Lessons</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{course.totalDuration}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-slate-500" />
                        <span>AI Certified</span>
                      </div>
                    </div>

                    {/* Instructor details */}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#0D1117] border border-white/5 flex items-center justify-center font-display font-bold text-white text-xs shadow-inner">
                          {course.instructor.split(" ").pop()?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-slate-500 text-[9px] uppercase tracking-wider font-bold">Professor</p>
                          <p className="text-slate-200 text-xs font-semibold">{course.instructor}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform">
                        <span>{isActive ? "Learning" : "Enroll"}</span>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Quiz Marker Tag */}
                <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1 bg-amber-500 text-white font-semibold text-[9px] px-2 py-0.5 rounded-full shadow-sm">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>AI Interactive</span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center bg-[#161B22] border border-white/5 rounded-2xl p-8">
            <GraduationCap className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 font-medium text-sm">No courses matching your filters were found.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedDifficulty("All");
                setSelectedCategory("All");
              }}
              className="mt-4 text-xs font-bold text-indigo-400 hover:text-indigo-300 underline decoration-2 cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
