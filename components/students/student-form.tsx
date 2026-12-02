"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { createStudentAction, updateStudentAction } from "@/app/(dashboard)/actions/students.actions";
import { studentFormSchema, type StudentFormInput } from "@/lib/validations/student.schema";
import type { Student } from "@/lib/types/student.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";

export function StudentForm({ student }: { student?: Student }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!student;

  const form = useForm<StudentFormInput>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: student?.name ?? "",
      class: student?.class ?? "",
      school: student?.school ?? "",
      village: student?.village ?? "",
      guardianName: student?.guardianName ?? "",
      guardianContact: student?.guardianContact ?? "",
      address: student?.address ?? "",
      status: student?.status ?? "Active",
    },
  });

  async function onSubmit(values: StudentFormInput) {
    setSubmitting(true);
    const result = isEdit
      ? await updateStudentAction(student!.studentId, values)
      : await createStudentAction(values);
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(isEdit ? "Student updated." : `${result.student.name} registered as ${result.student.studentId}.`);
    router.push(isEdit ? `/students/${student!.studentId}` : `/students/${result.student.studentId}`);
  }

  return (
    <Card className="max-w-2xl">
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full name</FormLabel>
                    <FormControl>
                      <Input placeholder="Student's full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="class"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class / Standard</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 8th" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="school"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>School</FormLabel>
                    <FormControl>
                      <Input placeholder="School name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="village"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Village / Locality</FormLabel>
                    <FormControl>
                      <Input placeholder="Village name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="guardianName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent / guardian name</FormLabel>
                    <FormControl>
                      <Input placeholder="Guardian's name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="guardianContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guardian contact (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Phone number" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address / collection point</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Where the student collects/returns their bicycle" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <FormLabel>Active</FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Inactive students cannot be issued a bicycle.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value === "Active"}
                      onCheckedChange={(checked) => field.onChange(checked ? "Active" : "Inactive")}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Save changes" : "Register student"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
