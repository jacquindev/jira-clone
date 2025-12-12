"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import type { Project } from "@/config/types";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";

import { useCreateProjectModal } from "../../hooks/use-create-project-modal";

interface ProjectsListProps {
  data: Project[];
  total: number;
}

export const ProjectsList = ({ data, total }: ProjectsListProps) => {
  const { open } = useCreateProjectModal();
  const { workspaceId } = useParams<{ workspaceId: string }>();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold tracking-tight flex items-center gap-2">
          Projects
          <span className="text-muted-foreground font-normal">({total})</span>
        </CardTitle>
        <CardDescription>Overview of all your projects.</CardDescription>
        <CardAction>
          <Button variant="muted" size="icon-xs" onClick={open}>
            <PlusIcon className="size-4" />
          </Button>
        </CardAction>
      </CardHeader>

      <div className="px-6">
        <Separator />
      </div>

      <CardContent className="flex flex-col gap-6">
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.slice(0, 4).map((project) => (
            <li key={project.$id}>
              <Link
                href={`/workspaces/${workspaceId}/projects/${project.$id}`}
                className="block"
              >
                <Item
                  variant="outline"
                  className="bg-background border hover:border-foreground/20 transition rounded-md"
                >
                  <ItemMedia
                    variant="image"
                    className="rounded-md overflow-hidden aspect-square relative size-12"
                  >
                    <GeneratedAvatar
                      seed={project.name}
                      imageUrl={project.imageUrl}
                      variant="glass"
                      className="rounded-md"
                    />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="font-medium truncate">
                      {project.name}
                    </ItemTitle>
                  </ItemContent>
                </Item>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground text-center hidden first-of-type:block mx-auto w-full">
          No projects found
        </p>
      </CardContent>
    </Card>
  );
};
