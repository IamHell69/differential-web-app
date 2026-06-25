-- SQL Schema setup for Differential database (Supabase PostgreSQL)
-- Run this script in the Supabase SQL Editor to provision tables, triggers, and Row Level Security policies.

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    "displayName" TEXT NOT NULL,
    "email" TEXT,
    "accountType" TEXT NOT NULL CHECK ("accountType" IN ('guest', 'google')),
    "createdDate" TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    "rank" TEXT NOT NULL DEFAULT 'Medical Student',
    "xp" INTEGER NOT NULL DEFAULT 0,
    "unlockedModes" JSONB NOT NULL DEFAULT '["student-ward", "emergency-department"]'::jsonb,
    "competencies" JSONB NOT NULL DEFAULT '{
        "cardiology": {"level": 1, "xp": 0, "casesCompleted": 0},
        "respiratory": {"level": 1, "xp": 0, "casesCompleted": 0},
        "gastroenterology": {"level": 1, "xp": 0, "casesCompleted": 0},
        "neurology": {"level": 1, "xp": 0, "casesCompleted": 0},
        "endocrinology": {"level": 1, "xp": 0, "casesCompleted": 0},
        "emergencyMedicine": {"level": 1, "xp": 0, "casesCompleted": 0},
        "diagnostics": {"level": 1, "xp": 0, "casesCompleted": 0}
    }'::jsonb,
    "achievements" JSONB NOT NULL DEFAULT '[]'::jsonb,
    "statistics" JSONB NOT NULL DEFAULT '{
        "casesAttempted": 0,
        "casesCompleted": 0,
        "patientsSaved": 0,
        "patientsDeteriorated": 0,
        "patientsDeceased": 0,
        "correctDiagnosesCount": 0,
        "perfectShiftsCount": 0,
        "totalTimeSpentSeconds": 0
    }'::jsonb
);

-- Enable Row Level Security (RLS) on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create Policies

-- 1. Enable read access for profiles owners
CREATE POLICY "Allow owners to read their profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

-- 2. Enable insert access for profile owners
CREATE POLICY "Allow owners to insert their profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- 3. Enable update access for profile owners
CREATE POLICY "Allow owners to update their profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Trigger for Automatic Profile Generation on Google OAuth Signup
-- Whenever a user signs up via auth.users, automatically seed a corresponding profiles entry
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, "displayName", "email", "accountType")
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
        new.email,
        'google'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
