"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { createBicycleAction, updateBicycleAction } from "@/app/(dashboard)/actions/bicycles.actions";
import { bicycleFormSchema, type BicycleFormInput } from "@/lib/validations/bicycle.schema";
import type { Bicycle } from "@/lib/types/bicycle.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export function BicycleForm({ bicycle }: { bicycle?: Bicycle }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const isEdit = !!bicycle;

  const form = useForm<BicycleFormInput>({
    resolver: zodResolver(bicycleFormSchema),
    defaultValues: {
      brand: bicycle?.brand ?? "",
      model: bicycle?.model ?? "",
      type: bicycle?.type ?? "",
      condition: bicycle?.condition ?? "Good",
      location: bicycle?.location ?? "",
      acquisitionType: bicycle?.acquisitionType ?? "Donated",
      donorName: bicycle?.donorName ?? "",
    },
  });

  async function onSubmit(values: BicycleFormInput) {
    setSubmitting(true);
    const result = isEdit
      ? await updateBicycleAction(bicycle!.bicycleId, values)
      : await createBicycleAction(values);
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(isEdit ? "Bicycle updated." : `Registered as ${result.bicycle.bicycleId}.`);
    router.push(isEdit ? `/bicycles/${bicycle!.bicycleId}` : `/bicycles/${result.bicycle.bicycleId}`);
  }

  return (
    <Card className="max-w-2xl">
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Hero" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Ranger" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bicycle type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Standard / Geared" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="condition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Condition</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Good / Fair" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Collection point / location</FormLabel>
                  <FormControl>
                    <Input placeholder="Where this bicycle is kept" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="acquisitionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Acquisition type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Donated">Donated</SelectItem>
                        <SelectItem value="Purchased">Purchased</SelectItem>
                        <SelectItem value="Sponsored">Sponsored</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="donorName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Donor name (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="If donated or sponsored" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Save changes" : "Register bicycle"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
