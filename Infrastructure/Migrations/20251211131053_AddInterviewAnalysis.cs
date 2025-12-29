using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddInterviewAnalysis : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "InterviewAnalyses",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    InterviewId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FaceDetected = table.Column<bool>(type: "bit", nullable: false),
                    Emotion = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    AttentionScore = table.Column<double>(type: "float", nullable: false),
                    EyeContact = table.Column<bool>(type: "bit", nullable: false),
                    HeadPose = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    Confidence = table.Column<double>(type: "float", nullable: false),
                    FrameWidth = table.Column<int>(type: "int", nullable: false),
                    FrameHeight = table.Column<int>(type: "int", nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ModifiedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedById = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    ModifiedById = table.Column<string>(type: "nvarchar(450)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InterviewAnalyses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InterviewAnalyses_AspNetUsers_CreatedById",
                        column: x => x.CreatedById,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_InterviewAnalyses_AspNetUsers_ModifiedById",
                        column: x => x.ModifiedById,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_InterviewAnalyses_Interviews_InterviewId",
                        column: x => x.InterviewId,
                        principalTable: "Interviews",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_InterviewAnalyses_CreatedById",
                table: "InterviewAnalyses",
                column: "CreatedById");

            migrationBuilder.CreateIndex(
                name: "IX_InterviewAnalyses_InterviewId",
                table: "InterviewAnalyses",
                column: "InterviewId");

            migrationBuilder.CreateIndex(
                name: "IX_InterviewAnalyses_ModifiedById",
                table: "InterviewAnalyses",
                column: "ModifiedById");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "InterviewAnalyses");
        }
    }
}
